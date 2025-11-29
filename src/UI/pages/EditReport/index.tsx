import { useParams, useNavigate } from "react-router-dom";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { Form, App } from "antd";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import Select from "../../components/CustomAntdComponents/Select";
import { ImageUpload } from "../../components/form/ImageUpload";
import { useReport, useUpdateReport } from "../../../api/services/report.hooks";
import { useStockCategories } from "../../../api/services/stock-category.hooks";
import { useEffect, useState } from "react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import uploadFile from "../../../tools/uploadFile";
import { PathGenerators } from "../../../router/paths";

function EditReport() {
  const { message } = App.useApp();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [editorData, setEditorData] = useState("");

  // Fetch report data
  const { data: reportResponse, isLoading: isLoadingReport } = useReport(
    id || ""
  );

  // Fetch categories
  const { data: categoriesResponse } = useStockCategories();

  // Update mutation
  const updateReportMutation = useUpdateReport();

  // Handle file upload
  const handleFileUpload = (file: File) =>
    uploadFile({
      file,
      messageApi: message,
      successMessage: "Image uploaded successfully",
      errorMessage: "Failed to upload image",
    });

  const onSubmit = async (data: {
    title: string;
    author: string;
    stockCategory: string;
    url: string;
  }) => {
    if (!id) return;

    try {
      await updateReportMutation.mutateAsync({
        id,
        data: {
          title: data.title,
          author: data.author,
          bio: editorData,
          stock: reportResponse?.data.ticket || "",
          stock_category: data.stockCategory,
          url: data.url,
        },
      });

      message.success("Report updated successfully");
      navigate(PathGenerators.REPORT_DETAIL_ID(id));
    } catch (error) {
      message.error("Failed to update report");
      console.error("Report update error:", error);
    }
  };

  useEffect(() => {
    if (!reportResponse?.data) {
      return;
    }

    const report = reportResponse.data;
    setEditorData(report.bio || "");
    form.setFieldsValue({
      title: report.title,
      author: report.author,
      stockCategory: report.stock_category,
      url: report.url,
    });
  }, [form, reportResponse]);

  if (isLoadingReport) {
    return <div>Loading report data...</div>;
  }

  if (!reportResponse?.data) {
    return <div>Report not found</div>;
  }

  const report = reportResponse.data;

  // Category options
  const categoryOptions =
    categoriesResponse?.data?.map((category) => ({
      value: category.id,
      label: category.name,
    })) || [];

  return (
    <div>
      <PageTitle>Edit Report</PageTitle>
      <Form form={form} layout="vertical" onFinish={onSubmit}>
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

        <Form.Item label="Stock" name="stock">
          <Input value={report.ticket} disabled />
        </Form.Item>

        <Form.Item
          name="stockCategory"
          label="Stock Category"
          rules={[
            { required: true, message: "Please select stock category!" },
          ]}
        >
          <Select placeholder="Select stock category...">
            {categoryOptions.map((option) => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="url" label="Cover Image" valuePropName="value">
          <ImageUpload
            uploadRequest={handleFileUpload}
            onUploadSuccess={(uploadedUrl) => {
              form.setFieldValue("url", uploadedUrl);
            }}
          />
        </Form.Item>

        <Form.Item label="Report Body">
          <CKEditor
            /* @ts-ignore */
            editor={ClassicEditor}
            data={editorData}
            config={{
              placeholder: "Enter report body...",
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
              ],
            }}
            onChange={(_, editor) => {
              const data = editor.getData();
              setEditorData(data);
            }}
          />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={updateReportMutation.isPending}
            disabled={updateReportMutation.isPending}
          >
            Update Report
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}

export default EditReport;

