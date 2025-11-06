import { useState, useRef } from "react";
import { Button } from "../../components/CustomAntdComponents/Button";
import { BaseModal } from "../../components/CustomAntdComponents/BaseModal";
import { BriefCaseIcon } from "../../../assets/icons";
import styles from "./CreateModal.module.css";
import { Input } from "../../components/CustomAntdComponents/Input";

interface CreateModalProps {
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (isOpen: boolean) => void;
}

export const CreateModal = ({
  isCreateModalOpen,
  setIsCreateModalOpen,
}: CreateModalProps) => {
  const [portfolioName, setPortfolioName] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreatePortfolio = () => {
    // Handle portfolio creation with portfolioName and selectedFile
    console.log("Creating portfolio:", portfolioName, selectedFile);
    setIsCreateModalOpen(false);
    setPortfolioName("");
    setSelectedFile(null);
  };

  const handleCancel = () => {
    setIsCreateModalOpen(false);
    setPortfolioName("");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUploadCSV = () => {
    // Trigger file input click
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  return (
    <BaseModal
      open={isCreateModalOpen}
      onCancel={handleCancel}
      width={400}
      title="Create Portfolio"
      subtitle="Please enter a name for portfolio"
      icon={<BriefCaseIcon />}
      footer={
        <>
          <Button onClick={handleCancel} className={styles["upload-button"]}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleCreatePortfolio}
            className={styles["create-button"]}
            disabled={!portfolioName.trim()}
          >
            Create
          </Button>
        </>
      }
    >
      <div className={styles["modal-content-wrapper"]}>
        <div className={styles["form-field"]}>
          <label className={styles["field-label"]}>Portfolio name</label>
          <Input
            placeholder="Portfolio 1"
            value={portfolioName}
            onChange={(e) => setPortfolioName(e.target.value)}
            className={styles["portfolio-input"]}
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
      </div>
    </BaseModal>
  );
};
