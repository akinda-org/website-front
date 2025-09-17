import { Divider } from "antd";
import { PageTitle } from "../../components/PageTitle/PageTitle";
import styles from "./index.module.css"
import { WebinarCard } from "../../components/WebinarCard/WebinarCard";

const webinars = [
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Strategies",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Fundamentals",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Instruments",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Strategies",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Fundamentals",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Instruments",
        image: "/Image.png",
        author: "Nurmuhammad Ismoilov"
    },
]

export default function Academy() {
    return <div>
        <PageTitle>My Courses</PageTitle>
        <Divider />
        <div className={styles.courses}>
            {
                webinars.map((webinar) => (
                    <WebinarCard webinar={webinar} />
                ))
            }
        </div>
    </div>
}