import { PageTitle } from "../../components/PageTitle/PageTitle"
import { TrendUpIcon } from "../../../assets/icons"
import Select from "../../components/CustomAntdComponents/Select"
import { Button } from "../../components/CustomAntdComponents/Button"
import { PlusOutlined, ShareAltOutlined } from "@ant-design/icons"
import styles from './TopBlockPortfolios.module.css'

export const TopBlockPortfolios = () => {
    return (
        <div className={styles.container}>
            <div className={styles.leftSection}>
                <PageTitle withoutMb>My Portfolio</PageTitle>
                <div className={styles.gainInfo}>
                    <div>
                        Today's gain
                    </div>
                    <div className={styles.trendInfo}>
                        <TrendUpIcon />
                        0.51%
                    </div>
                </div>
            </div>
            <div className={styles.rightSection}>
                <Select className={styles.select} size='large' value="My Portfolio 2025" />
                <Button icon={<ShareAltOutlined />} size='large'>Share portfolio</Button>
                <Button icon={<PlusOutlined />} size='large'>Create New Portfolio</Button>
                <Button icon={<PlusOutlined />} size='large' type='primary'>Add Symbol</Button>
            </div>
        </div>
    )
}