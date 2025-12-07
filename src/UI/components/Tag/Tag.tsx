import { Tag as AntdTag, type TagProps } from "antd";
import { createUseStyles } from "react-jss";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles(() => ({
  tag: {
    display: "flex",
    flexDirection: "row",
    gap: 4,
    width: "max-content",
    alignItems: "center",
    borderRadius: 16,
    mixBlendMode: "multiply",
    fontSize: 12,
    fontWeight: 500,
    lineHeight: "18px",
    border: "1px solid transparent",
    padding: "2px 10px",
    "&.ant-tag-geekblue": {
      color: Color.blue[700],
      background: Color.blue[50],
      border: `1px solid ${Color.blue[200]}`,
    },
    "&.ant-tag-default": {
      color: Color.gray[700],
      background: Color.gray[200],
      border: `1px solid ${Color.gray[200]}`,

      "&:hover": {
        color: Color.gray[700],
        background: Color.gray[200],
        border: `1px solid ${Color.gray[200]}`,
      },
    },
    "&.ant-tag-green": {
      color: Color.success[700],
      background: Color.success[50],
      border: `1px solid ${Color.success[200]}`,
      fontWeight: 500,
      lineHeight: "20px",
      padding: "2px 10px",
      "& .anticon": {
        color: Color.success[500],
      },
      "&:hover": {
        color: Color.success[700],
        background: Color.success[50],
        border: `1px solid ${Color.success[200]}`,
      },
    },
    "&.ant-tag-red": {
      color: Color.error[700],
      background: Color.error[50],
      border: `1px solid ${Color.error[200]}`,
      fontWeight: 500,
      lineHeight: "20px",
      padding: "2px 10px",
      "& .anticon": {
        color: Color.error[500],
      },
      "&:hover": {
        color: Color.error[700],
        background: Color.error[50],
        border: `1px solid ${Color.error[200]}`,
      },
    },
    "&.ant-tag-blue": {
      color: Color.blue[700],
      background: Color.blue[50],
      border: `1px solid ${Color.blue[200]}`,
      fontWeight: 500,
      lineHeight: "20px",
      padding: "2px 10px",
      "& .anticon": {
        color: Color.blue[500],
      },
      "&:hover": {
        color: Color.blue[700],
        background: Color.blue[50],
        border: `1px solid ${Color.blue[200]}`,
      },
    },
    "&.ant-tag-orange": {
      color: "#B93815",
      background: "#FFF4ED",
      border: `1px solid #FFD6B8`,
      fontWeight: 500,
      lineHeight: "20px",
      padding: "2px 10px",
      "& .anticon": {
        color: "#FB6514",
      },
      "&:hover": {
        color: "#B93815",
        background: "#FFF4ED",
        border: `1px solid #FFD6B8`,
      },
    },
    "&.ant-tag-gold": {
      color: "#B93815",
      background: "#FFF4ED",
      border: `1px solid #FFD6B8`,
      fontWeight: 500,
      lineHeight: "20px",
      padding: "2px 10px",
      "& .anticon": {
        color: "#FB6514",
      },
      "&:hover": {
        color: "#B93815",
        background: "#FFF4ED",
        border: `1px solid #FFD6B8`,
      },
    },
    "&.ant-tag-yellow": {
      color: "#B93815",
      background: "#FFF4ED",
      border: `1px solid #FFD6B8`,
      fontWeight: 500,
      lineHeight: "20px",
      padding: "2px 10px",
      "& .anticon": {
        color: "#FB6514",
      },
      "&:hover": {
        color: "#B93815",
        background: "#FFF4ED",
        border: `1px solid #FFD6B8`,
      },
    },
  },
}));

export const Tag = ({ children, ...props }: TagProps) => {
  const classes = useStyles();

  return (
    <AntdTag className={classes.tag} {...props}>
      {children}
    </AntdTag>
  );
};
