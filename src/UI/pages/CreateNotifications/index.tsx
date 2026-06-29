import { CKEditor } from "@ckeditor/ckeditor5-react";
import { App, DatePicker, Divider, Flex, Form, TimePicker } from "antd";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { FormType } from "../../../type";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import Select from "../../components/CustomAntdComponents/Select";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import dayjs from "dayjs";
import {
  useNotification,
  useCreateNotification,
  useUpdateNotification,
} from "../../../api/services/notification.hooks";
import type {
  UpdateNotificationRequest,
  CreateNotificationRequest,
} from "../../../api/services/notification.type";
import { NotificationType } from "../../../api/services/notification.type";
import { Paths } from "../../../router/paths";

function CreateNotifications() {
  const { message } = App.useApp();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "Edit Notification" : "Create Notification";

  const [form] = Form.useForm();
  const [editorData, setEditorData] = useState<string>("");

  // Fetch notification data for editing
  const { data: notificationResponse, isLoading: isLoadingNotification } =
    useNotification(id || "");

  // Mutations
  const createNotificationMutation = useCreateNotification();
  const updateNotificationMutation = useUpdateNotification();

  // Convert CKEditor HTML into plain text so push notifications don't show raw tags (e.g. <p></p>)
  const htmlToPlainText = (html: string): string => {
    if (!html) return "";
    const withLineBreaks = html
      .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n");
    const doc = new DOMParser().parseFromString(withLineBreaks, "text/html");
    const text = doc.body.textContent || "";
    return text
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]+\n/g, "\n")
      .trim();
  };

  const onSubmit = async (data: {
    title: string;
    description: string;
    type: string;
    sendDate: dayjs.Dayjs;
    sendTime: dayjs.Dayjs;
  }) => {
    try {
      // Combine date and time into ISO 8601 format (2026-01-22T10:37:31Z)
      const sendAt = data.sendDate
        .hour(data.sendTime?.hour() || 0)
        .minute(data.sendTime?.minute() || 0)
        .second(data.sendTime?.second() || 0)
        .millisecond(0)
        .toISOString()
        .replace(/\.\d{3}Z$/, 'Z');

      // Convert type string to number for API
      const typeNumber = typeof data.type === 'string' && isNaN(Number(data.type))
        ? getTypeNumberFromKey(data.type)
        : Number(data.type);

      const plainDescription = htmlToPlainText(data.description);

      if (isEdit && id) {
        const updateData: UpdateNotificationRequest = {
          title: data.title,
          description: plainDescription,
          type: typeNumber, // API expects number
          send_at: sendAt,
        };

        await updateNotificationMutation.mutateAsync({ id, data: updateData });
        message.success("Notification updated successfully");
        navigate(Paths.NOTIFICATIONS);
      } else {
        const createData: CreateNotificationRequest = {
          title: data.title,
          description: plainDescription,
          type: typeNumber, // API expects number (e.g., 1, 2, 3)
          send_at: sendAt, // ISO string format (e.g., "2026-01-22T10:37:31Z")
        };
        
        await createNotificationMutation.mutateAsync(createData);
        message.success("Notification created successfully");
        navigate(Paths.NOTIFICATIONS);
      }
    } catch (error: any) {
      message.error(
        isEdit
          ? "Failed to update notification"
          : "Failed to create notification"
      );
      console.error("Notification operation error:", error);
    }
  };

  // Helper function to convert enum key string to number
  const getTypeNumberFromKey = (typeKey: string): number => {
    const typeMap: Record<string, number> = {
      "NOTIFICATION_TYPE_UNSPECIFIED": NotificationType.NOTIFICATION_TYPE_UNSPECIFIED,
      "NOTIFICATION_TYPE_INFO": NotificationType.NOTIFICATION_TYPE_INFO,
      "NOTIFICATION_TYPE_WARNING": NotificationType.NOTIFICATION_TYPE_WARNING,
      "NOTIFICATION_TYPE_ERROR": NotificationType.NOTIFICATION_TYPE_ERROR,
    };
    return typeMap[typeKey] || NotificationType.NOTIFICATION_TYPE_INFO;
  };

  // Prepare initial values for edit mode
  const initialValues = useMemo(() => {
    if (isEdit && notificationResponse?.data) {
      const notification = notificationResponse.data;
      const sendAt = notification.send_at
        ? dayjs(notification.send_at)
        : null;
      return {
        title: notification.title,
        description: notification.description,
        type: String(notification.type),
        sendDate: sendAt,
        sendTime: sendAt,
      };
    }
    return undefined;
  }, [isEdit, notificationResponse]);

  // Set form values when data is loaded (including CKEditor description)
  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
      setEditorData(initialValues.description || "");
    }
  }, [initialValues, form]);

  if (isEdit && isLoadingNotification) {
    return <div>Loading notification data...</div>;
  }

  const handleCancel = () => {
    navigate(Paths.NOTIFICATIONS);
  };

  return (
    <>
      <PageTitle>{PageTitleText}</PageTitle>
      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        initialValues={initialValues}
      >
        <Form.Item
          name="title"
          label="Title"
          rules={[{ required: true, message: "Please input title!" }]}
        >
          <Input placeholder="Notification title" />
        </Form.Item>

        <Form.Item
          name="type"
          label="Type"
          rules={[{ required: true, message: "Please select type!" }]}
        >
          <Select placeholder="Select type">
            <Select.Option value={String(NotificationType.NOTIFICATION_TYPE_INFO)}>
              Info
            </Select.Option>
            <Select.Option value={String(NotificationType.NOTIFICATION_TYPE_WARNING)}>
              Warning
            </Select.Option>
            <Select.Option value={String(NotificationType.NOTIFICATION_TYPE_ERROR)}>
              Error
            </Select.Option>
          </Select>
        </Form.Item>

        <Flex justify="space-between" align="center" gap={24}>
          <Form.Item
            style={{ width: "100%", flexGrow: "1" }}
            name="sendDate"
            label="Send Date"
            rules={[{ required: true, message: "Please select send date!" }]}
          >
            <DatePicker
              placeholder="DD/MM/YYYY"
              style={{ width: "100%", height: "44px" }}
              format="DD/MM/YYYY"
            />
          </Form.Item>

          <Form.Item
            style={{ width: "100%", flexGrow: "1" }}
            name="sendTime"
            label="Send Time"
            rules={[{ required: true, message: "Please select send time!" }]}
          >
            <TimePicker
              placeholder="HH:MM"
              style={{ width: "100%", height: "44px" }}
              format="HH:mm"
            />
          </Form.Item>
        </Flex>

        <Form.Item
          name="description"
          label="Description"
          rules={[
            { required: true, message: "Please input notification description!" },
          ]}
        >
          <CKEditor
            /* @ts-ignore */
            editor={ClassicEditor}
            data={editorData}
            config={{
              placeholder: "Write notification description...",
              toolbar: [
                "heading",
                "|",
                "fontfamily",
                "fontsize",
                "|",
                "bold",
                "italic",
                "link",
                "bulletedList",
                "numberedList",
                "|",
                "blockQuote",
                "insertTable",
                "undo",
                "redo",
                "mediaEmbed",
                "uploadImage",
              ],
              image: {
                toolbar: [
                  "imageTextAlternative",
                  "imageStyle:inline",
                  "imageStyle:block",
                  "imageStyle:side",
                ],
              },
            }}
            onChange={(_, editor) => {
              const data = editor.getData();
              setEditorData(data);
              form.setFieldsValue({ description: data });
            }}
          />
        </Form.Item>
        <Divider />
        <Form.Item>
          <Flex gap={12} justify="end">
            <Button onClick={handleCancel}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={
                createNotificationMutation.isPending ||
                updateNotificationMutation.isPending
              }
            >
              {formType === FormType.edit ? "Save changes" : "Create"}
            </Button>
          </Flex>
        </Form.Item>
      </Form>
    </>
  );
}

export default CreateNotifications;
