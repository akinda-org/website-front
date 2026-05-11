import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import { App, DatePicker, Divider, Flex, Form, Switch } from "antd";
import dayjs from "dayjs";
import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import {
  useCreateWebinar,
  useUpdateWebinar,
  useWebinar,
} from "../../../api/services/webinar.hooks";
import type {
  CreateWebinarRequest,
  UpdateWebinarRequest,
} from "../../../api/services/webinar.type";
import { Paths } from "../../../router/paths";
import { FormType } from "../../../type";
import { uploadFile } from "../../../tools/uploadFile";
import { Button } from "../../components/CustomAntdComponents/Button";
import Select from "../../components/CustomAntdComponents/Select";
import { ImageUpload } from "../../components/form/ImageUpload";
import { Input } from "../../components/CustomAntdComponents/Input";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { getWebinarCategorySelectOptions } from "../Webinar/constants";

function CreateWebinar() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "Edit Webinar" : "Create Webinar";
  const [form] = Form.useForm();
  const [editorData, setEditorData] = React.useState<string>("");

  // Fetch webinar data for editing
  const { data: webinarResponse, isLoading: isLoadingWebinar } = useWebinar(
    id || ""
  );

  // Mutations
  const createWebinarMutation = useCreateWebinar();
  const updateWebinarMutation = useUpdateWebinar();

  const onSubmit = async (data: {
    title: string;
    link: string;
    categories: string;
    coverImage: string;
    content: string;
    startDate: dayjs.Dayjs;
    endDate: dayjs.Dayjs;
    isActive: boolean;
  }) => {
    try {
      const start_date = data.startDate.toISOString();
      const end_date = data.endDate.toISOString();
      const is_active = data.isActive;

      if (isEdit && id) {
        const updateData: Omit<UpdateWebinarRequest, "id"> = {
          title: data.title,
          body: data.content,
          categories: data.categories,
          img_url: data.coverImage || "",
          url: data.link,
          start_date,
          end_date,
          is_active,
        };

        await updateWebinarMutation.mutateAsync({ id, data: updateData });
        message.success("Webinar updated successfully");
        navigate(Paths.WEBINARS);
      } else {
        const createData: CreateWebinarRequest = {
          title: data.title,
          body: data.content,
          categories: data.categories,
          img_url: data.coverImage || "",
          url: data.link,
          start_date,
          end_date,
          is_active,
        };

        await createWebinarMutation.mutateAsync(createData);
        message.success("Webinar created successfully");
        navigate(Paths.WEBINARS);
      }
    } catch (error) {
      message.error(
        isEdit ? "Failed to update webinar" : "Failed to create webinar"
      );
      console.error("Webinar operation error:", error);
    }
  };

  // Prepare initial values for edit mode
  const initialValues = React.useMemo(() => {
    if (isEdit && webinarResponse?.data) {
      const webinar = webinarResponse.data;
      return {
        title: webinar.title,
        link: webinar.url,
        categories: webinar.categories,
        coverImage: webinar.img_url || "",
        content: webinar.body,
        startDate: webinar.start_date ? dayjs(webinar.start_date) : undefined,
        endDate: webinar.end_date ? dayjs(webinar.end_date) : undefined,
        isActive: webinar.is_active ?? true,
      };
    }
    return {
      isActive: true,
    };
  }, [isEdit, webinarResponse]);

  const handleCoverUpload = React.useCallback(
    async (file: File) => {
      return uploadFile({
        file,
        messageApi: message,
        successMessage: "Image uploaded successfully",
        errorMessage: "Failed to upload image",
      });
    },
    [message],
  );

  React.useEffect(() => {
    if (isEdit && webinarResponse?.data && !isLoadingWebinar) {
      const webinar = webinarResponse.data;
      const bodyHtml = webinar.body || "";
      form.setFieldsValue({
        title: webinar.title,
        link: webinar.url,
        categories: webinar.categories,
        coverImage: webinar.img_url || "",
        content: bodyHtml,
        startDate: webinar.start_date ? dayjs(webinar.start_date) : undefined,
        endDate: webinar.end_date ? dayjs(webinar.end_date) : undefined,
        isActive: webinar.is_active ?? true,
      });
      setEditorData(bodyHtml);
    }
  }, [isEdit, webinarResponse, isLoadingWebinar, form]);

  if (isEdit && isLoadingWebinar) {
    return <div>Loading webinar data...</div>;
  }

  return (
    <div>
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
          <Input placeholder="Title" />
        </Form.Item>
        <Form.Item
          name="link"
          label="Webinar Embed Link"
          rules={[
            { required: true, message: "Please input Link!" },
            { type: "url", message: "Please enter a valid URL!" },
          ]}
        >
          <Input placeholder="Enter webinar URL" />
        </Form.Item>

        <Form.Item
          name="categories"
          label="Category"
          rules={[{ required: true, message: "Please select a category!" }]}
        >
          <Select
            placeholder="Select category"
            options={getWebinarCategorySelectOptions(t)}
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item name="isActive" label="Active" valuePropName="checked">
          <Switch />
        </Form.Item>

        <Form.Item
          name="startDate"
          label="Start"
          rules={[{ required: true, message: "Please select start date & time" }]}
        >
          <DatePicker showTime style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          name="endDate"
          label="End"
          rules={[{ required: true, message: "Please select end date & time" }]}
        >
          <DatePicker showTime style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item name="coverImage" label="Cover Image">
          <ImageUpload
            uploadRequest={handleCoverUpload}
            title="Click to upload"
            description="or drag and drop"
            hint="SVG, PNG, JPG or GIF (max. 800x400px)"
            replaceHint="Click or drag to replace image"
          />
        </Form.Item>

        <Form.Item
          name="content"
          label="Description"
          rules={[{ required: true, message: "Please input content!" }]}
        >
          <CKEditor
            key={isEdit ? String(id) : "create"}
            /* @ts-ignore */
            editor={ClassicEditor}
            data={editorData}
            config={{
              placeholder: "Напишите текст отчёта...",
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
              form.setFieldsValue({ content: data });
            }}
          />
        </Form.Item>

        <Divider />
        <Form.Item>
          <Flex gap={12} justify="end">
            <Button onClick={() => navigate(Paths.WEBINARS)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={
                createWebinarMutation.isPending ||
                updateWebinarMutation.isPending
              }
              disabled={
                createWebinarMutation.isPending ||
                updateWebinarMutation.isPending
              }
            >
              {formType === FormType.edit ? "Save changes" : "Create"}
            </Button>
          </Flex>
        </Form.Item>
      </Form>
    </div>
  );
}
export default CreateWebinar;
