import type React from "react"
import styles from "./WebinarCard.module.css"
import { Link } from "react-router-dom"
import { PathGenerators } from "../../../router/paths"

interface props {
    webinar: {
        title: string
        category: string
        image: string
    }
}


export const WebinarCard: React.FC<props> = ({ webinar }) => {
    return (
        <Link to={PathGenerators.WEBINAR_DETAIL_ID("1")}>
            <div className={styles.card} key={webinar.title}>
                <div className={styles.cardImage}>
                    <img src={webinar.image} alt={webinar.title} />
                </div>
                <div className={styles.cardBody}>
                    <div className={styles.cardTitle}>{webinar.title}</div>
                </div>
            </div>
        </Link>

    )
}