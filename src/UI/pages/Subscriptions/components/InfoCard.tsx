import type React from "react"
import styles from "./InfoCard.module.css"

export default function InfoCard({title, desc,children}:{title:string, desc?:string, children:React.ReactNode}){

    return (
        <div className={styles.card}>
            <div className={styles.title}>{title}</div>
            {desc && <div className={styles.desc}>{desc}</div>}
            {children}
        </div>
    )
}