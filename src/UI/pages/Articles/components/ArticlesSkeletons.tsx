import React from "react";
import { Skeleton } from "antd";
import categoriesStyles from "../../../components/CategoriesList/CategoriesList.module.css";
import articleCardStyles from "../../../components/ArticleCard/ArticleCard.module.css";

export const CategoriesListSkeleton: React.FC = () => (
  <div className={categoriesStyles.categories}>
    <Skeleton.Input
      active
      size="small"
      style={{ width: 150, height: 20, marginBottom: 20 }}
    />
    <div className={categoriesStyles.categoriesList}>
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton.Button
          key={index}
          active
          size="small"
          style={{ width: "100%", height: 40 }}
        />
      ))}
    </div>
  </div>
);

export const ArticleCardSkeleton: React.FC = () => (
  <div className={articleCardStyles.card}>
    <Skeleton.Image
      active
      style={{ width: 195, height: 130, flex: "0 0 195px" }}
    />
    <div style={{ flex: 1 }}>
      <Skeleton.Button
        active
        size="small"
        style={{ width: 120, height: 28, marginBottom: 12 }}
      />
      <Skeleton.Input
        active
        style={{ width: "100%", height: 28, marginBottom: 8 }}
      />
      <Skeleton.Input active style={{ width: "80%", height: 28 }} />
    </div>
  </div>
);

