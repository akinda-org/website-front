import { useParams, useNavigate } from "react-router-dom";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { FormType } from "../../../type";
import { Divider, Flex, Form, Typography, message } from "antd";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { UploadCloudIcon } from "../../../assets/icons";
import Upload from "../../components/CustomAntdComponents/Upload";
import { Button } from "../../components/CustomAntdComponents/Button";
import Select from "../../components/CustomAntdComponents/Select";
import { Input } from "../../components/CustomAntdComponents/Input";
import {
  useCreateWebinar,
  useUpdateWebinar,
  useWebinar,
} from "../../../api/services/webinar.hooks";
import type {
  CreateWebinarRequest,
  UpdateWebinarRequest,
} from "../../../api/services/webinar.type";
import React from "react";
import { Paths } from "../../../router/paths";

function CreateWebinar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "Edit Webinar" : "Create Webinar";
  const [form] = Form.useForm();

  // Fetch webinar data for editing
  const { data: webinarResponse, isLoading: isLoadingWebinar } = useWebinar(
    id || "dummy"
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
  }) => {
    try {
      if (isEdit && id) {
        const updateData: Omit<UpdateWebinarRequest, "id"> = {
          title: data.title,
          body: data.content,
          categories: data.categories,
          img_url: data.coverImage || "",
          url: data.link,
        };

        await updateWebinarMutation.mutateAsync({ id, data: updateData });
        message.success("Webinar updated successfully");
      } else {
        const createData: CreateWebinarRequest = {
          title: data.title,
          body: data.content,
          categories: data.categories,
          img_url: data.coverImage || "",
          url: data.link,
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
      };
    }
    return undefined;
  }, [isEdit, webinarResponse]);

  if (isEdit && isLoadingWebinar) {
    return <div>Loading webinar data...</div>;
  }

  const normFile = (e: { fileList: any }) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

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
          label="Categories"
          rules={[{ required: true, message: "Please input category!" }]}
        >
          <Input placeholder="Enter category (e.g., Finance Fundamentals)" />
        </Form.Item>

        <Form.Item
          name="coverImage"
          label="Cover Image"
          valuePropName="fileList"
          getValueFromEvent={normFile}
        >
          <Upload>
            <div
              style={{
                display: "grid",
                justifyItems: "center",
                gap: "4px",
              }}
            >
              <Button
                style={{ marginBottom: "8px" }}
                icon={<UploadCloudIcon />}
              />
              <Typography.Text type="secondary">
                {" "}
                <span className="linkText">Click to upload</span> or drag and
                drop
              </Typography.Text>
              <Typography.Text type="secondary">
                SVG, PNG, JPG or GIF (max. 800x400px)
              </Typography.Text>
            </div>
          </Upload>
        </Form.Item>

        <Form.Item
          name="content"
          label="Description"
          rules={[{ required: true, message: "Please input content!" }]}
        >
          <CKEditor
            /* @ts-ignore */
            editor={ClassicEditor}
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
