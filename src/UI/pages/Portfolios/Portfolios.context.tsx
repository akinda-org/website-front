import { message } from "antd";
import React from "react";
import {
  useCreatePortfolioFolder,
  usePortfolioFolders,
} from "../../../api/services/portfolio.hooks";
import type { PortfolioFolder } from "../../../api/services/portfolio.type";

interface PortfoliosContextValue {
  portfolios: PortfolioFolder[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  selectedPortfolioId?: string;
  setSelectedPortfolioId: (portfolioId: string) => void;
  isCreateModalOpen: boolean;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  createPortfolio: (name: string) => Promise<PortfolioFolder | undefined>;
  isCreatingPortfolio: boolean;
}

const PortfoliosContext = React.createContext<
  PortfoliosContextValue | undefined
>(undefined);

export const PortfoliosProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [selectedPortfolioId, setSelectedPortfolioId] = React.useState<
    string | undefined
  >(undefined);
  const [customPortfolios, setCustomPortfolios] = React.useState<
    PortfolioFolder[]
  >([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  const { data, isLoading, isError } = usePortfolioFolders({
    page: 1,
    limit: 50,
  });
  const {
    mutateAsync: createPortfolioMutation,
    isPending: isCreatingPortfolio,
  } = useCreatePortfolioFolder();

  const remotePortfolios = React.useMemo<PortfolioFolder[]>(() => {
    return data?.data ?? [];
  }, [data]);

  const portfolios = React.useMemo<PortfolioFolder[]>(() => {
    if (customPortfolios.length === 0) {
      return remotePortfolios;
    }

    const portfolioMap = new Map<string, PortfolioFolder>();

    remotePortfolios.forEach((portfolio) => {
      portfolioMap.set(portfolio.id, portfolio);
    });

    customPortfolios.forEach((portfolio) => {
      if (!portfolioMap.has(portfolio.id)) {
        portfolioMap.set(portfolio.id, portfolio);
      }
    });

    return Array.from(portfolioMap.values());
  }, [remotePortfolios, customPortfolios]);

  React.useEffect(() => {
    if (!selectedPortfolioId && portfolios.length > 0) {
      setSelectedPortfolioId(portfolios[0].id);
    }
  }, [portfolios, selectedPortfolioId]);

  const openCreateModal = React.useCallback(() => {
    setIsCreateModalOpen(true);
  }, []);

  const closeCreateModal = React.useCallback(() => {
    setIsCreateModalOpen(false);
  }, []);

  const updateSelectedPortfolioId = React.useCallback((portfolioId: string) => {
    setSelectedPortfolioId(portfolioId);
  }, []);

  const handlePortfolioCreated = React.useCallback(
    (portfolio: PortfolioFolder) => {
      setCustomPortfolios((prev) => {
        const exists = prev.some((item) => item.id === portfolio.id);
        if (exists) {
          return prev;
        }
        return [portfolio, ...prev];
      });
      setSelectedPortfolioId(portfolio.id);
    },
    []
  );

  const createPortfolio = React.useCallback(
    async (name: string): Promise<PortfolioFolder | undefined> => {
      try {
        const response = await createPortfolioMutation({ name });

        if (response?.data) {
          handlePortfolioCreated(response.data);
          message.success("Portfolio created successfully.");
          return response.data;
        }

        message.success("Portfolio created.");
        return undefined;
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to create portfolio.";
        message.error(errorMessage);
        throw error;
      }
    },
    [createPortfolioMutation, handlePortfolioCreated]
  );

  const value = React.useMemo<PortfoliosContextValue>(
    () => ({
      portfolios,
      isLoading,
      isError,
      isEmpty: !isLoading && portfolios.length === 0,
      selectedPortfolioId,
      setSelectedPortfolioId: updateSelectedPortfolioId,
      isCreateModalOpen,
      openCreateModal,
      closeCreateModal,
      createPortfolio,
      isCreatingPortfolio,
    }),
    [
      portfolios,
      isLoading,
      isError,
      selectedPortfolioId,
      isCreateModalOpen,
      openCreateModal,
      closeCreateModal,
      createPortfolio,
      isCreatingPortfolio,
      updateSelectedPortfolioId,
    ]
  );

  return (
    <PortfoliosContext.Provider value={value}>
      {children}
    </PortfoliosContext.Provider>
  );
};

export const usePortfoliosContext = (): PortfoliosContextValue => {
  const context = React.useContext(PortfoliosContext);

  if (!context) {
    throw new Error(
      "usePortfoliosContext must be used within a PortfoliosProvider"
    );
  }

  return context;
};
