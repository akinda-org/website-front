import { Divider } from "antd";
import styles from "./index.module.css";


const articles = [
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Strategies",
        image: "/Image.png",
        readTime: "5 min read",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Fundamentals",
        image: "/Image.png",
        readTime: "5 min read",
    },
    {
        title: "Asia stocks rise as markets weigh stability of the Iran-Israel ceasefire",
        category: "Risk Management",
        image: "/Image.png",
        readTime: "5 min read",
    },
]

export default function ArticleDetails() {

    return (
        <div className={styles.container}>
            <video width="640" height="360" controls>
                <source src="https://www.youtube.com/watch?v=vXZrMhfUJPQ" type="video/mp4" />
                Your browser does not support the video tag.
            </video>
            <h1 className={styles.title}>The Complete Foundation Stock Trading Course</h1>
            <Divider />
            <h1 className={styles.heading}>About</h1>
            <p className={styles.text}>
                Mohsen has a deep passion for finance and computer science. Having studied and worked in the field, he has developed a deep understanding of the financial industry's many facets: Long-term investing, shorter-term trading, and automation.
                Mohsen has started Bloom Trading because of his passion for the financial field and teaching others about the financial markets and programming.
            </p>
            <span className="linkText">Read more</span>
        </div >
    )
}