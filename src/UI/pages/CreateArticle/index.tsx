import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import { Divider, Flex, Form, App } from "antd";
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useArticle,
  useCreateArticle,
  useUpdateArticle,
} from "../../../api/services/article.hooks";
import { useArticleCategories } from "../../../api/services/article-category.hooks";
import type {
  CreateArticleRequest,
  UpdateArticleRequest,
} from "../../../api/services/article.type";
import { Paths } from "../../../router/paths";
import { FormType } from "../../../type";
import { uploadFile } from "../../../tools/uploadFile";
import api from "../../../api/auth/api";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { Select } from "../../components/CustomAntdComponents/Select";
import { ImageUpload } from "../../components/form/ImageUpload";
import { PageTitle } from "../../components/PageTitle/PageTitle";

class CKEditorUploadAdapter {
  private loader: { file: Promise<File> };
  constructor(loader: { file: Promise<File> }) {
    this.loader = loader;
  }
  upload() {
    return this.loader.file.then((file) => {
      const formData = new FormData();
      formData.append("file", file);
      return api
        .post("/file/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then((response) => {
          if (!response.data?.success) throw new Error("Upload failed");
          return { default: response.data.data as string };
        });
    });
  }
  abort() {}
}

function CKEditorUploadAdapterPlugin(editor: {
  plugins: {
    get: (name: string) => {
      createUploadAdapter: (loader: unknown) => CKEditorUploadAdapter;
    };
  };
}) {
  editor.plugins.get("FileRepository").createUploadAdapter = (loader) =>
    new CKEditorUploadAdapter(loader as { file: Promise<File> });
}

function CreateArticle() {
  const { message } = App.useApp();
  const { slug: articleSlug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const isEdit = articleSlug !== undefined && articleSlug.length > 0;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "Edit  Article" : "Create  Article";
  const [form] = Form.useForm();
  const [editorData, setEditorData] = React.useState<string>("");

  // Fetch article data for editing
  const { data: articleResponse, isLoading: isLoadingArticle } = useArticle(
    articleSlug ?? "",
  );

  // Fetch article categories
  const { data: categoriesResponse, isLoading: isLoadingCategories } =
    useArticleCategories();

  // Mutations
  const createArticleMutation = useCreateArticle();
  const updateArticleMutation = useUpdateArticle();

  const onSubmit = async (data: {
    title: string;
    author: string;
    category_ids: string[];
    coverImage: string;
    content: string;
    read_time: number;
  }) => {
    try {
      const images = data.coverImage ? [data.coverImage] : [];

      if (isEdit) {
        const articleIdForUpdate = articleResponse?.data?.article?.id;
        if (!articleIdForUpdate) {
          message.error("Article data is not loaded yet");
          return;
        }

        const updateData: UpdateArticleRequest = {
          title: data.title,
          author: data.author,
          body: data.content,
          category_ids: data.category_ids || [],
          images: images,
          read_time: Number(data.read_time) || 5,
          id: articleIdForUpdate,
        };

        await updateArticleMutation.mutateAsync({
          id: articleIdForUpdate,
          data: updateData,
        });
        message.success("Article updated successfully");
        navigate(Paths.ARTICLES);
      } else {
        const createData: CreateArticleRequest = {
          title: data.title,
          author: data.author,
          body: data.content,
          category_ids: data.category_ids || [],
          images: images,
          read_time: Number(data.read_time),
        };

        await createArticleMutation.mutateAsync(createData);
        message.success("Article created successfully");
        navigate(Paths.ARTICLES);
      }
    } catch (error) {
      message.error(
        isEdit ? "Failed to update article" : "Failed to create article",
      );
      console.error("Article operation error:", error);
    }
  };

  // Prepare initial values for edit mode
  const initialValues = React.useMemo(() => {
    if (isEdit && articleResponse?.data) {
      const article = articleResponse.data?.article;
      console.log(article);

      return {
        title: article.title,
        author: article.author,
        category_ids: article.category_ids || [],
        coverImage: article?.images?.[0] || "",
        content: article.body,
        read_time: article.read_time,
      };
    }
    return undefined;
  }, [isEdit, articleResponse]);

  // Set form values when article data is loaded (especially for CKEditor)
  React.useEffect(() => {
    if (isEdit && articleResponse?.data && !isLoadingArticle) {
      const article = articleResponse.data.article;
      form.setFieldsValue({
        title: article.title,
        author: article.author,
        category_ids: article.category_ids || [],
        coverImage: article?.images?.[0] || "",
        content: article.body,
        read_time: article.read_time,
      });
      // Set editor data separately for CKEditor
      setEditorData(article.body || "");
    }
  }, [isEdit, articleResponse, isLoadingArticle, form]);

  // Prepare category options for Select
  const categoryOptions = React.useMemo(() => {
    if (!categoriesResponse?.data) return [];
    return categoriesResponse.data.map((category) => ({
      label: category.name,
      value: category.id,
    }));
  }, [categoriesResponse]);

  // Handle image upload
  const handleImageUpload = React.useCallback(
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

  if (isEdit && isLoadingArticle) {
    return <div>Loading article data...</div>;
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
          name="author"
          label="Author"
          rules={[{ required: true, message: "Please input author!" }]}
        >
          <Input placeholder="Enter author name" />
        </Form.Item>

        <Form.Item
          name="category_ids"
          label="Categories"
          rules={[
            { required: true, message: "Please select at least one category!" },
          ]}
        >
          <Select
            mode="multiple"
            placeholder="Select categories"
            disabled={isLoadingCategories}
            options={categoryOptions}
            style={{ width: "100%" }}
          />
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
          rules={[{ required: false }]}
        >
          <ImageUpload
            uploadRequest={handleImageUpload}
            title="Click to upload"
            description="or drag and drop"
            hint="SVG, PNG, JPG or GIF (max. 800×400px)"
            replaceHint="Click or drag to replace image"
          />
        </Form.Item>

        <Form.Item
          name="content"
          label="Description"
          rules={[{ required: true, message: "Please input content!" }]}
        >
          <CKEditor
            /* @ts-ignore */
            editor={ClassicEditor}
            data={editorData}
            config={{
              extraPlugins: [CKEditorUploadAdapterPlugin],
              placeholder: "Напишите текст отчёта...",
              toolbar: [
                "heading",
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
