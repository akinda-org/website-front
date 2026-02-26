import React from "react";
import { Checkbox as AntCheckbox, type CheckboxProps } from "antd";
import { createUseStyles } from "react-jss";
import classNames from "classnames";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  customCheckbox: {
    "& .ant-checkbox": {
      borderRadius: "4px",
    },
    "& .ant-checkbox-inner": {
      borderRadius: "4px",
      border: `1.5px solid ${Color.border.primary}`,
      width: "18px",
      height: "18px",
      transition: "all 0.3s ease",
    },
    "& .ant-checkbox:hover .ant-checkbox-inner": {
      borderColor: Color.brand.solid,
    },
    "& .ant-checkbox-checked .ant-checkbox-inner": {
      backgroundColor: Color.brand.solid,
      borderColor: Color.brand.solid,
    },
    "& .ant-checkbox-checked::after": {
      border: `1.5px solid ${Color.brand.solid}`,
    },
    "& .ant-checkbox-disabled .ant-checkbox-inner": {
      backgroundColor: Color.gray[50],
      borderColor: Color.border.secondary,
    },
    "& .ant-checkbox + span": {
      fontSize: 14,
      color: Color.text.secondary,
      paddingLeft: "8px",
    },
  },
});

const CustomCheckbox: React.FC<CheckboxProps> = ({ className, ...props }) => {
  const classes = useStyles();
  return (
    <AntCheckbox
      className={classNames(className, classes.customCheckbox)}
      {...props}
    />
  );
};

export const Checkbox = CustomCheckbox;

