import { useParams, useNavigate } from "react-router-dom";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { FormType } from "../../../type";
import { Form, App, Tag } from "antd";
import { is402Error } from "../../../api/utils/error.utils";
import { useShowUpgradeModal } from "../../../hooks/useShowUpgradeModal";
import { UpgradeLimitModal } from "../../components/UpgradeLimitModal";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import Select from "../../components/CustomAntdComponents/Select";
import { ImageUpload } from "../../components/form/ImageUpload";
import {
  useCreateCombinedStockAnalysis,
  useUpdateStockAnalysis,
  useStockAnalysis,
} from "../../../api/services/stock-analysis.hooks";
import { useStockCategories } from "../../../api/services/stock-category.hooks";
import type {
  CreateCombinedStockAnalysisRequest,
  UpdateStockAnalysisRequest,
} from "../../../api/services/stock-analysis.type";
import { useEffect, useState } from "react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  RESULT_OPTIONS,
  SIGNAL_DISPLAY_MAP,
  UPDATE_OPTIONS,
  toUpdateOptionValue,
} from "../StockAnalyses/constants";
import { getSignalTagColor } from "../TopHalalStock/components/TopHalalStockInfo/components/Ownership/utils";
import api from "../../../api/auth/api";
import uploadFile from "../../../tools/uploadFile";

function CreateStockAnalys() {
  const { message } = App.useApp();
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    showUpgradeModal,
    isUpgradeModalOpen,
    closeUpgradeModal,
  } = useShowUpgradeModal();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit
      ? "Edit Stock Analysis"
      : "Create Stock Analysis";
  const [form] = Form.useForm();
  const [editorData, setEditorData] = useState("");
  const [stockOptions, setStockOptions] = useState<
    { value: string; label: string }[]
  >([]);

  // Fetch stock analysis data for editing
  const { data: stockAnalysisResponse, isLoading: isLoadingStockAnalysis } =
    useStockAnalysis(id ?? "");

  // Fetch categories
  const { data: categoriesResponse } = useStockCategories();

  // Mutations
  const createCombinedStockAnalysisMutation = useCreateCombinedStockAnalysis();
  const updateStockAnalysisMutation = useUpdateStockAnalysis();

  // Handle file upload
  const handleFileUpload = (file: File) =>
    uploadFile({
      file,
      messageApi: message,
      successMessage: "Image uploaded successfully",
      errorMessage: "Failed to upload image",
    });

  // Handle stock search
  const handleStockSearch = async (searchQuery: string) => {
    if (searchQuery.length > 0) {
      try {
        const response = await api.get(
          `/stock-analyses/search?symbol=${searchQuery}`
        );
        const options =
          response.data?.data?.map((stock: any) => ({
            value: stock.symbol,
            label: `${stock.symbol} - ${stock.name}`,
          })) || [];
        setStockOptions(options);
      } catch (error) {
        console.error("Error searching stocks:", error);
      }
    } else {
      setStockOptions([]);
    }
  };

  const onSubmit = async (data: {
    title: string;
    author: string;
    stock: string;
    stockCategory: string;
    signal?: string;
    updated_result?: string;
    result?: string;
    url: string;
  }) => {
    try {
      if (isEdit && id) {
        const persisted = stockAnalysisResponse?.data;
        if (!persisted) {
          message.error("Stock analysis data is not loaded");
          return;
        }

        const updateData: UpdateStockAnalysisRequest = {
          id,
          body: editorData,
          category_id: data.stockCategory,
          given_by: data.author,
          signal: persisted.signal,
          ticket: data.stock,
          title: data.title,
          url: data.url,
          updated_result: data.updated_result!,
          result: data.result ?? persisted.result,
        };

        await updateStockAnalysisMutation.mutateAsync({ id, data: updateData });
        message.success("Stock analysis updated successfully");
      } else {
        if (!data.signal) {
          message.error("Please select signal");
          return;
        }
        const createData: CreateCombinedStockAnalysisRequest = {
          author: data.author,
          body: editorData,
          category_id: data.stockCategory,
          signal: data.signal,
          ticket: data.stock,
          title: data.title,
          url: data.url,
        };

        await createCombinedStockAnalysisMutation.mutateAsync(createData);
        message.success("Stock analysis and report created successfully");
        navigate("/stock-analyses");
      }
    } catch (error) {
      if (is402Error(error)) {
        showUpgradeModal();
        return;
      }
      message.error(
        isEdit
          ? "Failed to update stock analysis"
          : "Failed to create stock analysis"
      );
      console.error("Stock analysis operation error:", error);
    }
  };

  useEffect(() => {
    if (!isEdit || !stockAnalysisResponse?.data) {
      return;
    }

    const analysis = stockAnalysisResponse.data;
    setEditorData(analysis.body || "");
    form.setFieldsValue({
      title: analysis.title,
      author: analysis.given_by,
      stock: analysis.ticket,
      stockCategory: analysis.category_id,
      updated_result: toUpdateOptionValue(analysis.updated_result),
      result: analysis.result,
      url: analysis.url,
    });
  }, [form, isEdit, stockAnalysisResponse]);

  if (isEdit && isLoadingStockAnalysis) {
    return <div>Loading stock analysis data...</div>;
  }

  // Signal options
  const signalOptions = Object.entries(SIGNAL_DISPLAY_MAP).map(
    ([value, label]) => ({
      value,
      label,
    })
  );

  // Category options
  const categoryOptions =
    categoriesResponse?.data?.map((category) => ({
      value: category.id,
      label: category.name,
    })) || [];

  return (
    <div>
      <PageTitle>{PageTitleText}</PageTitle>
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

        <Form.Item
          name="stock"
          label="Stock"
          rules={[{ required: true, message: "Please select stock!" }]}
        >
          <Select
            showSearch
            placeholder="Search and select stock..."
            onSearch={handleStockSearch}
            filterOption={false}
          >
            {stockOptions.map((option) => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="stockCategory"
          label="Stock Category"
          rules={[{ required: true, message: "Please select stock category!" }]}
        >
          <Select placeholder="Select stock category...">
            {categoryOptions.map((option) => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        {isEdit && stockAnalysisResponse?.data ? (
          <>
            <Form.Item label="Signal (set when report was created)">
              <Tag color={getSignalTagColor(stockAnalysisResponse.data.signal)}>
                {SIGNAL_DISPLAY_MAP[stockAnalysisResponse.data.signal] ??
                  stockAnalysisResponse.data.signal}
              </Tag>
            </Form.Item>
            <Form.Item
              name="updated_result"
              label="Update"
              rules={[{ required: true, message: "Please select update!" }]}
            >
              <Select placeholder="Select update...">
                {UPDATE_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="result" label="Result">
              <Select placeholder="Select result..." allowClear>
                {RESULT_OPTIONS.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </>
        ) : (
          <Form.Item
            name="signal"
            label="Signal"
            rules={[{ required: true, message: "Please select signal!" }]}
          >
            <Select placeholder="Select signal...">
              {signalOptions.map((option) => (
                <Select.Option key={option.value} value={option.value}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        )}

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
            loading={
              createCombinedStockAnalysisMutation.isPending ||
              updateStockAnalysisMutation.isPending
            }
            disabled={
              createCombinedStockAnalysisMutation.isPending ||
              updateStockAnalysisMutation.isPending
            }
          >
            {formType === FormType.edit ? "Update" : "Create"} Stock Analysis
          </Button>
        </Form.Item>
      </Form>

      <UpgradeLimitModal
        open={isUpgradeModalOpen}
        onClose={closeUpgradeModal}
      />
    </div>
  );
}
export default CreateStockAnalys;
