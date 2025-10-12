import { useParams, useNavigate } from "react-router-dom";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { FormType } from "../../../type";
import { Form, message } from "antd";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import {
  useCreateReport,
  useUpdateReport,
  useReport,
} from "../../../api/services/report.hooks";
import type {
  CreateReportRequest,
  UpdateReportRequest,
} from "../../../api/services/report.type";
import React from "react";

function CreateReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit ? "Edit Report" : "Create Report";
  const [form] = Form.useForm();

  // Fetch report data for editing
  const { data: reportResponse, isLoading: isLoadingReport } = useReport(
    id || "dummy",
    {
      enabled: isEdit && !!id,
    }
  );

  // Mutations
  const createReportMutation = useCreateReport();
  const updateReportMutation = useUpdateReport();

  const onSubmit = async (data: {
    title: string;
    author: string;
    bio: string;
    stock: string;
    stock_category: string;
    url: string;
  }) => {
    try {
      if (isEdit && id) {
        const updateData: Omit<UpdateReportRequest, "id"> = {
          title: data.title,
          author: data.author,
          bio: data.bio,
          stock: data.stock,
          stock_category: data.stock_category,
          url: data.url,
        };

        await updateReportMutation.mutateAsync({ id, data: updateData });
        message.success("Report updated successfully");
      } else {
        const createData: CreateReportRequest = {
          title: data.title,
          author: data.author,
          bio: data.bio,
          stock: data.stock,
          stock_category: data.stock_category,
          url: data.url,
        };

        await createReportMutation.mutateAsync(createData);
        message.success("Report created successfully");
        navigate("/reports");
      }
    } catch (error) {
      message.error(
        isEdit ? "Failed to update report" : "Failed to create report"
      );
      console.error("Report operation error:", error);
    }
  };

  // Prepare initial values for edit mode
  const initialValues = React.useMemo(() => {
    if (isEdit && reportResponse?.data) {
      const report = reportResponse.data;
      return {
        title: report.title,
        author: report.author,
        bio: report.bio,
        stock: report.stock,
        stock_category: report.stock_category,
        url: report.url,
      };
    }
    return undefined;
  }, [isEdit, reportResponse]);

  if (isEdit && isLoadingReport) {
    return <div>Loading report data...</div>;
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
          label="Report Title"
          rules={[{ required: true, message: "Please input report title!" }]}
        >
          <Input placeholder="Report title" />
        </Form.Item>

        <Form.Item
          name="author"
          label="Author"
          rules={[{ required: true, message: "Please input author!" }]}
        >
          <Input placeholder="Enter author name" />
        </Form.Item>

        <Form.Item
          name="bio"
          label="Author Bio"
          rules={[{ required: true, message: "Please input author bio!" }]}
        >
          <Input.TextArea placeholder="Enter author bio" rows={3} />
        </Form.Item>

        <Form.Item
          name="stock"
          label="Related Stock"
          rules={[{ required: true, message: "Please input related stock!" }]}
        >
          <Input placeholder="Enter stock symbol" />
        </Form.Item>

        <Form.Item
          name="stock_category"
          label="Stock Category"
          rules={[{ required: true, message: "Please input stock category!" }]}
        >
          <Input placeholder="Enter stock category" />
        </Form.Item>

        <Form.Item
          name="url"
          label="Report URL"
          rules={[
            { required: true, message: "Please input report URL!" },
            { type: "url", message: "Please enter a valid URL!" },
          ]}
        >
          <Input placeholder="Enter report URL" />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={
              createReportMutation.isPending || updateReportMutation.isPending
            }
            disabled={
              createReportMutation.isPending || updateReportMutation.isPending
            }
          >
            {formType === FormType.edit ? "Update" : "Create"} Report
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
export default CreateReport;
