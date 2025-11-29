import React from "react";
import { InputNumber as AntInputNumber, type InputNumberProps } from "antd";
import { createUseStyles } from "react-jss";
import classNames from "classnames";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  customInputNumber: {
    width: "100%",
    "&.ant-input-number": {
      borderRadius: "8px",
      fontSize: 14,
      transition: "all 0.3s ease",
      border: `1px solid ${Color.border.primary}`,
      "&:hover": {
        borderColor: Color.brand.solid,
      },
      "&:focus, &.ant-input-number-focused": {
        borderColor: Color.brand.solid,
        boxShadow: `0 0 0 0.5px ${Color.brand.solid}`,
      },
    },
    "& .ant-input-number-input-wrap": {},
    "& .ant-input-number-input": {
      padding: "0",
      fontSize: 14,
    },
    "& .ant-input-number-handler-wrap": {
      opacity: 1,
      "& .ant-input-number-handler": {
        borderColor: Color.border.primary,
        "&:hover": {
          color: Color.brand.solid,
        },
        "&.ant-input-number-handler-up": {
          borderTopRightRadius: "8px",
        },
        "&.ant-input-number-handler-down": {
          borderBottomRightRadius: "8px",
        },
      },
    },
    "&.ant-input-number-disabled": {
      "& .ant-input-number": {
        backgroundColor: Color.gray[50],
        borderColor: Color.border.secondary,
        cursor: "not-allowed",
      },
    },
  },
});

const CustomInputNumber: React.FC<InputNumberProps> = ({
  className,
  ...props
}) => {
  const classes = useStyles();
  return (
    <AntInputNumber
      className={classNames(className, classes.customInputNumber)}
      {...props}
    />
  );
};

export const InputNumber = CustomInputNumber;
