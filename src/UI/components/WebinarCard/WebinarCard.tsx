import type React from "react"
import styles from "./WebinarCard.module.css"

interface props {
    webinar: {
        title: string
        category: string
        image: string
    }
}


export const WebinarCard: React.FC<props> = ({ webinar }) => {
    return (
        <div className={styles.card} key={webinar.title}>
            <div className={styles.cardImage}>
                <img src={webinar.image} alt={webinar.title} />
            </div>
            <div className={styles.cardBody}>
                <div className={styles.cardTitle}>{webinar.title}</div>
            </div>
        </div>

    )
}