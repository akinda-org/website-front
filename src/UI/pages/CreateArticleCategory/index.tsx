import { App, Divider, Flex, Form } from "antd";
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useArticleCategory,
  useCreateArticleCategory,
  useUpdateArticleCategory,
} from "../../../api/services/article-category.hooks";
import type {
  CreateArticleCategoryRequest,
  UpdateArticleCategoryRequest,
} from "../../../api/services/article-category.type";
import { Paths } from "../../../router/paths";
import { FormType } from "../../../type";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import { PageTitle } from "../../components/PageTitle/PageTitle";

function CreateArticleCategory() {
  const { message } = App.useApp();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id !== undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "Edit Article Category" : "Create Article Category";
  const [form] = Form.useForm();

  // Fetch category data for editing
  const { data: categoryResponse, isLoading: isLoadingCategory } =
    useArticleCategory(id || "");

  // Mutations
  const createCategoryMutation = useCreateArticleCategory();
  const updateCategoryMutation = useUpdateArticleCategory();

  const onSubmit = async (data: { name: string }) => {
    try {
      if (isEdit && id) {
        const updateData: UpdateArticleCategoryRequest = {
          id,
          name: data.name,
        };

        await updateCategoryMutation.mutateAsync(updateData);
        message.success("Article category updated successfully");
        navigate(Paths.ARTICLE_CATEGORIES);
      } else {
        const createData: CreateArticleCategoryRequest = {
          name: data.name,
        };

        await createCategoryMutation.mutateAsync(createData);
        message.success("Article category created successfully");
        navigate(Paths.ARTICLE_CATEGORIES);
      }
    } catch (error) {
      message.error(
        isEdit
          ? "Failed to update article category"
          : "Failed to create article category"
      );
      console.error("Article category operation error:", error);
    }
  };

  // Prepare initial values for edit mode
  const initialValues = React.useMemo(() => {
    if (isEdit && categoryResponse?.data) {
      const category = categoryResponse.data;
      return {
        name: category.name,
      };
    }
    return undefined;
  }, [isEdit, categoryResponse]);

  // Set form values when category data is loaded
  React.useEffect(() => {
    if (isEdit && categoryResponse?.data && !isLoadingCategory) {
      const category = categoryResponse.data;
      form.setFieldsValue({
        name: category.name,
      });
    }
  }, [isEdit, categoryResponse, isLoadingCategory, form]);

  const isLoading = isLoadingCategory && isEdit;

  return (
    <div>
      <PageTitle>{PageTitleText}</PageTitle>
      <Divider />
      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        initialValues={initialValues}
        disabled={isLoading}
      >
        <Form.Item
          label="Name"
          name="name"
          rules={[
            { required: true, message: "Please enter category name" },
            { min: 1, message: "Category name must be at least 1 character" },
            { max: 255, message: "Category name must be at most 255 characters" },
          ]}
        >
          <Input placeholder="Enter category name" size="large" />
        </Form.Item>

        <Flex gap={12} justify="flex-end" style={{ marginTop: 24 }}>
          <Button
            size="large"
            onClick={() => navigate(Paths.ARTICLE_CATEGORIES)}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            size="large"
            htmlType="submit"
            loading={
              createCategoryMutation.isPending ||
              updateCategoryMutation.isPending
            }
          >
            {isEdit ? "Update" : "Create"}
          </Button>
        </Flex>
      </Form>
    </div>
  );
}

export default CreateArticleCategory;

