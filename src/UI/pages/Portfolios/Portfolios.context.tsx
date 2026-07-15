/* eslint-disable react-refresh/only-export-components */
import { App } from "antd";
import { useQueryState } from "nuqs";
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  useCreatePortfolioFolder,
  useCreatePortfolioStock,
  useDeletePortfolioFolder,
  useDeletePortfolioStock,
  usePortfolioFolders,
  usePortfolioStocks,
  useUpdatePortfolioFolder,
  useUpdatePortfolioStock,
} from "../../../api/services/portfolio.hooks";
import {
  useSnaptradeAccounts,
  useSnaptradeLogin,
} from "../../../api/services/financial-integration.hooks";
import type {
  GetPortfolioStocksQuery,
  PortfolioFolder,
  PortfolioStock,
  PortfolioStocksPagination,
} from "../../../api/services/portfolio.type";
import type { SnaptradeAccount } from "../../../api/services/financial-integration.type";
import { useHasActiveSubscription } from "../../../api/services/pricing-plan.hooks";
import { useAuth } from "../../../api/auth/AuthProvider";
import { is402Error } from "../../../api/utils/error.utils";
import { Paths } from "../../../router/paths";
import { isIOSDevice } from "../../../utils/platform";

type PortfolioModalMode = "create" | "edit";

interface PortfoliosContextValue {
  portfolios: PortfolioFolder[];
  accounts: SnaptradeAccount[];
  currentPortfolio?: PortfolioFolder;
  currentAccount?: SnaptradeAccount;
  currentSelectionName?: string;
  currentSelectionBadge?: string;
  activeSelectionType?: "portfolio" | "account";
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  selectedPortfolioId?: string;
  selectedAccountId?: string;
  setSelectedPortfolioId: (portfolioId?: string) => void;
  setSelectedAccountId: (accountId?: string) => void;
  isConnectBrokerModalOpen: boolean;
  connectBrokerUrl?: string;
  isConnectingBroker: boolean;
  /** SnapTrade login API returned 402 (subscription limit); show upgrade UI in ConnectBroker */
  isConnectBroker402: boolean;
  openConnectBrokerModal: () => Promise<void>;
  closeConnectBrokerModal: () => void;
  isCreateModalOpen: boolean;
  modalMode: PortfolioModalMode;
  editingPortfolio?: PortfolioFolder | null;
  openCreateModal: () => void;
  openUpdateModal: (portfolio: PortfolioFolder) => void;
  closeCreateModal: () => void;
  createPortfolio: (name: string) => Promise<PortfolioFolder | undefined>;
  updatePortfolio: (
    portfolioId: string,
    name: string,
  ) => Promise<PortfolioFolder | undefined>;
  isCreatingPortfolio: boolean;
  isUpdatingPortfolio: boolean;
  openDeleteModal: (portfolio: PortfolioFolder) => void;
  closeDeleteModal: () => void;
  isDeleteModalOpen: boolean;
  portfolioToDelete?: PortfolioFolder | null;
  deletePortfolio: (portfolioId: string) => Promise<void>;
  isDeletingPortfolio: boolean;
  // Stocks
  stocks: PortfolioStock[];
  stocksPagination?: PortfolioStocksPagination;
  stocksQuery: GetPortfolioStocksQuery;
  setStocksQuery: (
    updater: (prev: GetPortfolioStocksQuery) => GetPortfolioStocksQuery,
  ) => void;
  isStocksLoading: boolean;
  isStocksFetching: boolean;
  isStocksError: boolean;
  addStocks: (
    items: Array<{ ticker: string; quantity: number }>,
  ) => Promise<void>;
  updateStock: (stockId: string, ticker: string) => Promise<void>;
  deleteStock: (stockId: string, ticker?: string) => Promise<void>;
  isAddingStock: boolean;
  isUpdatingStock: boolean;
  isDeletingStock: boolean;
}

const PortfoliosContext = React.createContext<
  PortfoliosContextValue | undefined
>(undefined);

export const PortfoliosProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { hasActiveSubscription, isFetching: isSubscriptionFetching } =
    useHasActiveSubscription();
  const { message, modal } = App.useApp();
  const [portfolioIdParam, setPortfolioIdParam] = useQueryState("portfolioId", {
    history: "replace",
    defaultValue: "",
  });
  const [accountIdParam, setAccountIdParam] = useQueryState("accountId", {
    history: "replace",
    defaultValue: "",
  });
  const [selectedPortfolioId, setSelectedPortfolioId] = React.useState<
    string | undefined
  >(undefined);
  const [selectedAccountId, setSelectedAccountId] = React.useState<
    string | undefined
  >(undefined);
  const [customPortfolios, setCustomPortfolios] = React.useState<
    PortfolioFolder[]
  >([]);
  const [isConnectBrokerModalOpen, setIsConnectBrokerModalOpen] =
    React.useState(false);
  const [connectBrokerUrl, setConnectBrokerUrl] = React.useState<
    string | undefined
  >(undefined);
  const [isConnectBroker402, setIsConnectBroker402] = React.useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [modalMode, setModalMode] =
    React.useState<PortfolioModalMode>("create");
  const [editingPortfolio, setEditingPortfolio] =
    React.useState<PortfolioFolder | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
  const [portfolioToDelete, setPortfolioToDelete] =
    React.useState<PortfolioFolder | null>(null);

  const { data, isLoading, isError } = usePortfolioFolders(
    {
      page: 1,
      limit: 50,
    },
    {
      enabled: !!user,
    },
  );
  const {
    data: accountsResponse,
    isLoading: isAccountsLoading,
    isError: isAccountsError,
  } = useSnaptradeAccounts({
    enabled: !!user,
  });
  const { mutateAsync: connectBrokerMutation, isPending: isConnectingBroker } =
    useSnaptradeLogin();
  const {
    mutateAsync: createPortfolioMutation,
    isPending: isCreatingPortfolio,
  } = useCreatePortfolioFolder();
  const {
    mutateAsync: updatePortfolioMutation,
    isPending: isUpdatingPortfolio,
  } = useUpdatePortfolioFolder();
  const {
    mutateAsync: deletePortfolioMutation,
    isPending: isDeletingPortfolio,
  } = useDeletePortfolioFolder();
  const [stocksQuery, setStocksQueryState] =
    React.useState<GetPortfolioStocksQuery>({
      page: 1,
      limit: 10,
      folder_id: undefined,
      filter: undefined,
      field: undefined,
    });
  const {
    data: stocksResponse,
    isLoading: isStocksLoading,
    isFetching: isStocksFetching,
    isError: isStocksError,
    refetch: refetchStocks,
  } = usePortfolioStocks(stocksQuery, Boolean(stocksQuery.folder_id));
  const {
    mutateAsync: createPortfolioStockMutation,
    isPending: isAddingStock,
  } = useCreatePortfolioStock();
  const {
    mutateAsync: updatePortfolioStockMutation,
    isPending: isUpdatingStock,
  } = useUpdatePortfolioStock();
  const {
    mutateAsync: deletePortfolioStockMutation,
    isPending: isDeletingStockMutation,
  } = useDeletePortfolioStock();

  const remotePortfolios = React.useMemo<PortfolioFolder[]>(() => {
    return data?.data ?? [];
  }, [data]);

  const accounts = React.useMemo<SnaptradeAccount[]>(() => {
    return [...(accountsResponse?.data ?? [])].sort((a, b) => {
      const aTime = new Date(a.created_at).getTime();
      const bTime = new Date(b.created_at).getTime();
      return bTime - aTime;
    });
  }, [accountsResponse]);

  const portfolios = React.useMemo<PortfolioFolder[]>(() => {
    const portfolioMap = new Map<string, PortfolioFolder>();

    remotePortfolios.forEach((portfolio) => {
      portfolioMap.set(portfolio.id, portfolio);
    });

    customPortfolios.forEach((portfolio) => {
      portfolioMap.set(portfolio.id, portfolio);
    });

    return Array.from(portfolioMap.values()).sort((a, b) => {
      const aTime = new Date(a.created_at).getTime();
      const bTime = new Date(b.created_at).getTime();
      return bTime - aTime;
    });
  }, [remotePortfolios, customPortfolios]);

  React.useEffect(() => {
    if (portfolioIdParam) {
      setSelectedPortfolioId(portfolioIdParam);
    } else {
      setSelectedPortfolioId(undefined);
    }
  }, [portfolioIdParam]);

  React.useEffect(() => {
    if (accountIdParam) {
      setSelectedAccountId(accountIdParam);
    } else {
      setSelectedAccountId(undefined);
    }
  }, [accountIdParam]);

  React.useEffect(() => {
    setStocksQueryState((prev) => ({
      ...prev,
      folder_id: selectedAccountId
        ? undefined
        : (selectedPortfolioId ?? undefined),
      page: 1,
    }));
  }, [selectedAccountId, selectedPortfolioId]);

  const openCreateModal = React.useCallback(() => {
    setModalMode("create");
    setEditingPortfolio(null);
    setIsCreateModalOpen(true);
  }, []);

  const openConnectBrokerModal = React.useCallback(async () => {
    // Broker integration requires an active subscription. When the plan data is
    // already loaded and shows no active plan, skip opening the modal and send
    // the user straight to the subscription page (hidden on iOS).
    if (!isSubscriptionFetching && !hasActiveSubscription) {
      if (!isIOSDevice()) {
        navigate(Paths.SUBSCRIPTIONS);
      }
      return;
    }

    setIsConnectBrokerModalOpen(true);
    setConnectBrokerUrl(undefined);
    setIsConnectBroker402(false);

    try {
      const response = await connectBrokerMutation();
      setConnectBrokerUrl(response.data);
    } catch (error) {
      // The backend enforces the subscription limit with HTTP 402. Treat it as
      // "no subscription" and redirect to the subscription page.
      if (is402Error(error)) {
        setIsConnectBrokerModalOpen(false);
        if (!isIOSDevice()) {
          navigate(Paths.SUBSCRIPTIONS);
        }
        return;
      }
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to start broker connection.";
      message.error(errorMessage);
      setIsConnectBrokerModalOpen(false);
    }
  }, [
    connectBrokerMutation,
    hasActiveSubscription,
    isSubscriptionFetching,
    message,
    navigate,
  ]);

  const closeConnectBrokerModal = React.useCallback(() => {
    setIsConnectBrokerModalOpen(false);
    setConnectBrokerUrl(undefined);
    setIsConnectBroker402(false);
  }, []);

  const openUpdateModal = React.useCallback((portfolio: PortfolioFolder) => {
    setModalMode("edit");
    setEditingPortfolio(portfolio);
    setIsCreateModalOpen(true);
  }, []);

  const closeCreateModal = React.useCallback(() => {
    setIsCreateModalOpen(false);
    setEditingPortfolio(null);
    setModalMode("create");
  }, []);

  const openDeleteModal = React.useCallback((portfolio: PortfolioFolder) => {
    setPortfolioToDelete(portfolio);
    setIsDeleteModalOpen(true);
  }, []);

  const closeDeleteModal = React.useCallback(() => {
    setIsDeleteModalOpen(false);
    setPortfolioToDelete(null);
  }, []);

  const updateSelectedPortfolioId = React.useCallback(
    (portfolioId?: string) => {
      setSelectedPortfolioId(portfolioId);
      setSelectedAccountId(undefined);
      setPortfolioIdParam(portfolioId ?? "");
      setAccountIdParam("");
    },
    [setAccountIdParam, setPortfolioIdParam],
  );

  const updateSelectedAccountId = React.useCallback(
    (accountId?: string) => {
      setSelectedAccountId(accountId);
      setAccountIdParam(accountId ?? "");
      setPortfolioIdParam("");
    },
    [setAccountIdParam, setPortfolioIdParam],
  );

  const upsertCustomPortfolio = React.useCallback(
    (portfolio: PortfolioFolder) => {
      setCustomPortfolios((prev) => {
        const withoutCurrent = prev.filter((item) => item.id !== portfolio.id);
        return [portfolio, ...withoutCurrent];
      });
    },
    [],
  );

  const removeCustomPortfolio = React.useCallback((portfolioId: string) => {
    setCustomPortfolios((prev) =>
      prev.filter((portfolio) => portfolio.id !== portfolioId),
    );
  }, []);

  const handlePortfolioCreated = React.useCallback(
    (portfolio: PortfolioFolder) => {
      upsertCustomPortfolio(portfolio);
      updateSelectedPortfolioId(portfolio.id);
    },
    [updateSelectedPortfolioId, upsertCustomPortfolio],
  );

  const handlePortfolioUpdated = React.useCallback(
    (portfolio: PortfolioFolder) => {
      upsertCustomPortfolio(portfolio);
      updateSelectedPortfolioId(portfolio.id);
    },
    [updateSelectedPortfolioId, upsertCustomPortfolio],
  );

  React.useEffect(() => {
    if (isLoading || isAccountsLoading) {
      return;
    }

    if (portfolios.length === 0 && accounts.length === 0) {
      updateSelectedPortfolioId(undefined);
      return;
    }

    if (
      selectedAccountId &&
      accounts.some((account) => account.id === selectedAccountId)
    ) {
      return;
    }

    if (
      selectedPortfolioId &&
      portfolios.some((portfolio) => portfolio.id === selectedPortfolioId)
    ) {
      return;
    }

    const latestPortfolio = portfolios[0];
    if (latestPortfolio) {
      updateSelectedPortfolioId(latestPortfolio.id);
      return;
    }

    const latestAccount = accounts[0];
    if (latestAccount) {
      updateSelectedAccountId(latestAccount.id);
    }
  }, [
    accounts,
    isAccountsLoading,
    isLoading,
    portfolios,
    selectedAccountId,
    selectedPortfolioId,
    updateSelectedAccountId,
    updateSelectedPortfolioId,
  ]);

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
    [createPortfolioMutation, handlePortfolioCreated, message],
  );

  const updatePortfolio = React.useCallback(
    async (portfolioId: string, name: string) => {
      try {
        const response = await updatePortfolioMutation({
          id: portfolioId,
          name,
        });

        if (response?.data) {
          handlePortfolioUpdated(response.data);
          message.success("Portfolio updated successfully.");
          return response.data;
        }

        message.success("Portfolio updated.");
        return undefined;
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to update portfolio.";
        message.error(errorMessage);
        throw error;
      }
    },
    [handlePortfolioUpdated, message, updatePortfolioMutation],
  );

  const deletePortfolio = React.useCallback(
    async (portfolioId: string) => {
      try {
        await deletePortfolioMutation(portfolioId);
        removeCustomPortfolio(portfolioId);
        message.success("Portfolio deleted successfully.");

        if (selectedPortfolioId === portfolioId) {
          updateSelectedPortfolioId(undefined);
        }
        closeDeleteModal();
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to delete portfolio.";
        message.error(errorMessage);
        throw error;
      }
    },
    [
      closeDeleteModal,
      deletePortfolioMutation,
      message,
      removeCustomPortfolio,
      selectedPortfolioId,
      updateSelectedPortfolioId,
    ],
  );

  const addStocks = React.useCallback(
    async (items: Array<{ ticker: string; quantity: number }>) => {
      if (!selectedPortfolioId) {
        message.warning("Select or create a portfolio first.");
        return;
      }

      for (const item of items) {
        try {
          await createPortfolioStockMutation({
            folder_id: selectedPortfolioId,
            ticker: item.ticker,
            quantity: item.quantity,
          });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to add stock.";
          message.error(errorMessage);
          throw error;
        }
      }

      message.success("Stocks added successfully.");
      refetchStocks();
    },
    [createPortfolioStockMutation, message, refetchStocks, selectedPortfolioId],
  );

  const updateStock = React.useCallback(
    async (stockId: string, ticker: string) => {
      try {
        await updatePortfolioStockMutation({ id: stockId, ticker });
        await refetchStocks();
        message.success("Stock updated successfully.");
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to update stock.";
        message.error(errorMessage);
        throw error;
      }
    },
    [message, refetchStocks, updatePortfolioStockMutation],
  );

  const deleteStock = React.useCallback(
    async (stockId: string, ticker?: string) => {
      if (!selectedPortfolioId) {
        return;
      }

      modal.confirm({
        title: "Delete Stock",
        content: `Are you sure you want to delete ${ticker ?? "this stock"}?`,
        okText: "Delete",
        okType: "danger",
        cancelText: "Cancel",
        onOk: () =>
          deletePortfolioStockMutation({
            id: stockId,
            folder_id: selectedPortfolioId,
          })
            .then(() => refetchStocks())
            .then(() => {
              message.success("Stock deleted successfully.");
            })
            .catch((error) => {
              const errorMessage =
                error instanceof Error
                  ? error.message
                  : "Failed to delete stock.";
              message.error(errorMessage);
              throw error;
            }),
      });
    },
    [
      deletePortfolioStockMutation,
      message,
      modal,
      refetchStocks,
      selectedPortfolioId,
    ],
  );

  const currentPortfolio = React.useMemo(() => {
    if (!selectedPortfolioId) {
      return undefined;
    }

    return portfolios.find((portfolio) => portfolio.id === selectedPortfolioId);
  }, [portfolios, selectedPortfolioId]);

  const currentAccount = React.useMemo(() => {
    if (!selectedAccountId) {
      return undefined;
    }

    return accounts.find((account) => account.id === selectedAccountId);
  }, [accounts, selectedAccountId]);

  const activeSelectionType = React.useMemo<
    PortfoliosContextValue["activeSelectionType"]
  >(() => {
    if (currentAccount) {
      return "account";
    }

    if (currentPortfolio) {
      return "portfolio";
    }

    return undefined;
  }, [currentAccount, currentPortfolio]);

  const currentSelectionName = currentAccount?.name ?? currentPortfolio?.name;
  const currentSelectionBadge =
    activeSelectionType === "account" ? "Broker" : undefined;

  const value = React.useMemo<PortfoliosContextValue>(
    () => ({
      portfolios,
      accounts,
      currentPortfolio,
      currentAccount,
      currentSelectionName,
      currentSelectionBadge,
      activeSelectionType,
      isLoading: isLoading || isAccountsLoading,
      isError: isError || isAccountsError,
      isEmpty:
        !isLoading &&
        !isAccountsLoading &&
        portfolios.length === 0 &&
        accounts.length === 0,
      selectedPortfolioId,
      selectedAccountId,
      setSelectedPortfolioId: updateSelectedPortfolioId,
      setSelectedAccountId: updateSelectedAccountId,
      isConnectBrokerModalOpen,
      connectBrokerUrl,
      isConnectingBroker,
      isConnectBroker402,
      openConnectBrokerModal,
      closeConnectBrokerModal,
      isCreateModalOpen,
      modalMode,
      editingPortfolio,
      openCreateModal,
      openUpdateModal,
      closeCreateModal,
      createPortfolio,
      updatePortfolio,
      isCreatingPortfolio,
      isUpdatingPortfolio,
      openDeleteModal,
      closeDeleteModal,
      isDeleteModalOpen,
      portfolioToDelete,
      deletePortfolio,
      isDeletingPortfolio,
      stocks: stocksResponse?.data ?? [],
      stocksPagination: stocksResponse?.pagination,
      stocksQuery,
      setStocksQuery: (updater) =>
        setStocksQueryState((prev) => updater({ ...prev })),
      isStocksLoading,
      isStocksFetching,
      isStocksError,
      addStocks,
      updateStock,
      deleteStock,
      isAddingStock,
      isUpdatingStock,
      isDeletingStock: isDeletingStockMutation,
    }),
    [
      accounts,
      activeSelectionType,
      currentAccount,
      portfolios,
      currentPortfolio,
      currentSelectionBadge,
      currentSelectionName,
      isAccountsError,
      isAccountsLoading,
      isLoading,
      isError,
      selectedAccountId,
      selectedPortfolioId,
      updateSelectedAccountId,
      updateSelectedPortfolioId,
      isConnectBrokerModalOpen,
      connectBrokerUrl,
      isConnectingBroker,
      isConnectBroker402,
      openConnectBrokerModal,
      closeConnectBrokerModal,
      isCreateModalOpen,
      modalMode,
      editingPortfolio,
      openCreateModal,
      openUpdateModal,
      closeCreateModal,
      createPortfolio,
      updatePortfolio,
      isCreatingPortfolio,
      isUpdatingPortfolio,
      openDeleteModal,
      closeDeleteModal,
      isDeleteModalOpen,
      portfolioToDelete,
      deletePortfolio,
      isDeletingPortfolio,
      stocksResponse,
      stocksQuery,
      isStocksLoading,
      isStocksFetching,
      isStocksError,
      addStocks,
      updateStock,
      deleteStock,
      isAddingStock,
      isUpdatingStock,
      isDeletingStockMutation,
    ],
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
      "usePortfoliosContext must be used within a PortfoliosProvider",
    );
  }

  return context;
};
