import { useParams, useNavigate } from "react-router-dom";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import { FormType } from "../../../type";
import { Form, App, Upload, Typography } from "antd";
import { Button } from "../../components/CustomAntdComponents/Button";
import { Input } from "../../components/CustomAntdComponents/Input";
import Select from "../../components/CustomAntdComponents/Select";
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
import { useState, useMemo } from "react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import { UploadCloudIcon } from "../../../assets/icons";
import { SIGNAL_DISPLAY_MAP } from "../StockAnalyses/constants";
import api from "../../../api/auth/api";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  upload: {
    display: "grid",
    justifyItems: "center",
    gap: "4px",
  },
});

function CreateReport() {
  const classes = useStyles();

  const { message } = App.useApp();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id != undefined;
  const formType = isEdit ? FormType.edit : FormType.create;
  const PageTitleText =
    formType === FormType.edit
      ? "Edit Stock Analysis"
      : "Create Stock Analysis";
  const [form] = Form.useForm();
  const [editorData, setEditorData] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [stockOptions, setStockOptions] = useState<
    { value: string; label: string }[]
  >([]);

  // Fetch stock analysis data for editing
  const { data: stockAnalysisResponse, isLoading: isLoadingStockAnalysis } =
    useStockAnalysis(id || "dummy");

  // Fetch categories
  const { data: categoriesResponse } = useStockCategories();

  // Mutations
  const createCombinedStockAnalysisMutation = useCreateCombinedStockAnalysis();
  const updateStockAnalysisMutation = useUpdateStockAnalysis();

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post("/file/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (response.data.success) {
        setCoverImageUrl(response.data.data);
        form.setFieldsValue({ url: response.data.data });
        message.success("Image uploaded successfully");
        return response.data.data;
      } else {
        message.error("Failed to upload image");
        return "";
      }
    } catch (error) {
      message.error("Failed to upload image");
      return "";
    }
  };

  const customRequest = async ({ file, onSuccess, onError }: any) => {
    try {
      const url = await handleFileUpload(file as File);

      onSuccess(url);
    } catch (error) {
      onError(error);
    }
  };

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
    signal: string;
    url: string;
  }) => {
    try {
      if (isEdit && id) {
        const updateData: UpdateStockAnalysisRequest = {
          id,
          body: editorData,
          category_id: data.stockCategory,
          given_by: data.author,
          signal: data.signal,
          ticket: data.stock,
          title: data.title,
          url: data.url,
          updated_result: data.signal,
        };

        await updateStockAnalysisMutation.mutateAsync({ id, data: updateData });
        message.success("Stock analysis updated successfully");
      } else {
        const createData: CreateCombinedStockAnalysisRequest = {
          author: data.author,
          body: editorData,
          category_id: data.stockCategory,
          signal: data.signal,
          ticket: data.stock,
          title: data.title,
          url: coverImageUrl,
        };

        await createCombinedStockAnalysisMutation.mutateAsync(createData);
        message.success("Stock analysis and report created successfully");
        navigate("/stock-analyses");
      }
    } catch (error) {
      message.error(
        isEdit
          ? "Failed to update stock analysis"
          : "Failed to create stock analysis"
      );
      console.error("Stock analysis operation error:", error);
    }
  };

  // Prepare initial values for edit mode
  const initialValues = useMemo(() => {
    if (isEdit && stockAnalysisResponse?.data) {
      const analysis = stockAnalysisResponse.data;
      setEditorData(analysis.body || "");
      setCoverImageUrl(analysis.url || "");
      return {
        title: analysis.title,
        author: analysis.given_by,
        stock: analysis.ticket,
        stockCategory: analysis.category_id,
        signal: analysis.signal,
        url: analysis.url,
      };
    }
    return {};
  }, [isEdit, stockAnalysisResponse]);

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

        <Form.Item name="url" label="Cover Image">
          <Upload
            customRequest={customRequest}
            listType="picture"
            maxCount={1}
            accept="image/*"
          >
            <div className={classes.upload}>
              {coverImageUrl ? (
                <img
                  src={coverImageUrl}
                  alt="Cover"
                  style={{ maxWidth: 200, maxHeight: 200 }}
                />
              ) : (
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
                    <span className="linkText">Click to upload</span> or drag
                    and drop
                  </Typography.Text>
                  <Typography.Text type="secondary">
                    SVG, PNG, JPG or GIF (max. 800x400px)
                  </Typography.Text>
                </div>
              )}
            </div>
          </Upload>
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
    </div>
  );
}
export default CreateReport;
