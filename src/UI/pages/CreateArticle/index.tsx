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
  useCreateArticle,
  useUpdateArticle,
  useArticle,
} from "../../../api/services/article.hooks";
import type {
  CreateArticleRequest,
  UpdateArticleRequest,
} from "../../../api/services/article.type";
import React from "react";
import { Paths } from "../../../router/paths";

function CreateArticle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "Edit  Article" : "Create  Article";
  const [form] = Form.useForm();

  // Fetch article data for editing
  const { data: articleResponse, isLoading: isLoadingArticle } = useArticle(
    id || "dummy"
  );

  // Mutations
  const createArticleMutation = useCreateArticle();
  const updateArticleMutation = useUpdateArticle();

  const onSubmit = async (data: {
    title: string;
    author: string;
    category_id: string;
    coverImage: string;
    content: string;
    read_time: number;
  }) => {
    try {
      const images = data.coverImage ? [data.coverImage] : [];

      if (isEdit && id) {
        const updateData: Omit<UpdateArticleRequest, "id"> = {
          title: data.title,
          author: data.author,
          body: data.content,
          category_id: data.category_id,
          images: images,
          read_time: data.read_time || 5,
        };

        await updateArticleMutation.mutateAsync({ id, data: updateData });
        message.success("Article updated successfully");
      } else {
        const createData: CreateArticleRequest = {
          title: data.title,
          author: data.author,
          body: data.content,
          category_id: data.category_id,
          images: images,
          read_time: data.read_time || 5,
        };

        await createArticleMutation.mutateAsync(createData);
        message.success("Article created successfully");
        navigate(Paths.ARTICLES);
      }
    } catch (error) {
      message.error(
        isEdit ? "Failed to update article" : "Failed to create article"
      );
      console.error("Article operation error:", error);
    }
  };

  // Prepare initial values for edit mode
  const initialValues = React.useMemo(() => {
    if (isEdit && articleResponse?.data) {
      const article = articleResponse.data;
      return {
        title: article.title,
        author: article.author,
        category_id: article.category_id,
        coverImage: article.images[0] || "",
        content: article.body,
        read_time: article.read_time,
      };
    }
    return undefined;
  }, [isEdit, articleResponse]);

  if (isEdit && isLoadingArticle) {
    return <div>Loading article data...</div>;
  }

  const normFile = () => {
    // if (Array.isArray(e)) {
    //   return e;
    // }
    // return e?.fileList;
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
          name="author"
          label="Author"
          rules={[{ required: true, message: "Please input author!" }]}
        >
          <Input placeholder="Enter author name" />
        </Form.Item>

        <Form.Item
          name="category_id"
          label="Category"
          rules={[{ required: true, message: "Please select category!" }]}
        >
          <Input placeholder="Enter category ID" />
        </Form.Item>

        <Form.Item
          name="read_time"
          label="Read Time (minutes)"
          rules={[{ required: true, message: "Please input read time!" }]}
        >
          <Input type="number" placeholder="Enter read time in minutes" />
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
            <Button onClick={() => navigate(Paths.ARTICLES)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={
                createArticleMutation.isPending ||
                updateArticleMutation.isPending
              }
              disabled={
                createArticleMutation.isPending ||
                updateArticleMutation.isPending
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
export default CreateArticle;
