import { Divider, Flex } from "antd";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import styles from "./index.module.css"
import { useState } from "react";
import { CategoriesList } from "../../components/CategoriesList/CategoriesList";
import { Button } from "../../components/CustomAntdComponents/Button";
import { PlusOutlined } from "@ant-design/icons";
import Select from "../../components/CustomAntdComponents/Select";
import { WebinarCard } from "../../components/WebinarCard/WebinarCard";
import { Link } from "react-router-dom";
import { Paths } from "../../../router/paths";

const categories = [
    {
        id: 1,
        name: "View all",
    },
    {
        id: 2,
        name: "Finance Fundamentals",
    },
    {
        id: 3,
        name: "Stock Screening",
    },
    {
        id: 4,
        name: "Strategies",
    },
    {
        id: 5,
        name: "Instruments",
    },
    {
        id: 6,
        name: "Risk Management",
    },
    {
        id: 7,
        name: "Case Studies",
    },
]

const webinars = [
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Strategies",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Fundamentals",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Instruments",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Strategies",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Fundamentals",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Instruments",
        image: "/Image.png",
    },
]

export default function Articles() {
    const [activeCategory, setActiveCategory] = useState(categories[0].name);

    return (
        <div>
            <Flex align="center" justify="space-between" className={styles.top}>
                <PageTitle withoutMb>Akinda Webinars</PageTitle>
                <Link to={Paths.WEBINARS_CREATE}>
                    <Button type="primary" size="large" icon={<PlusOutlined />} >Create Webinar</Button>
                </Link>
            </Flex>
            <Divider className={styles.divider} />
            <Select value={activeCategory} onChange={(value) => { setActiveCategory(value) }} className={styles.categoriesSelect}>
                {
                    categories.map((categorie) => (
                        <Select.Option value={categorie.name}>{categorie.name}</Select.Option>
                    ))
                }
            </Select>
            <div className={styles.body}>
                <aside className={styles.left}>
                    <CategoriesList categories={categories} activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
                </aside>

                <aside className={styles.right}>
                    <div className={styles.cards}>
                        {
                            webinars.filter((webinar) => activeCategory === "View all" || webinar.category === activeCategory).map((webinar) => (
                                <WebinarCard webinar={webinar} />
                            ))
                        }
                    </div>
                </aside>
            </div>
        </div >
    )
}