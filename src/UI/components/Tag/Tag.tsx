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
      color: "#735400", // deeper golden yellow for text
      background: "#FFFBE6", // soft pastel yellow background (from Ant Design gold palette)
      border: `1px solid #FFE58F`, // delicate gold border
      fontWeight: 500,
      lineHeight: "20px",
      padding: "2px 10px",
      "& .anticon": {
        color: "#FFD700", // bright gold icon
      },
      "&:hover": {
        color: "#927500",
        background: "#FFF2C4",
        border: `1px solid #FFD666`,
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
