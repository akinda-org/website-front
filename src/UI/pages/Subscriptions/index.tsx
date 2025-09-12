import { Divider, Flex } from "antd"
import { PageTitle } from "../../components/PageTitle/PageTitle"
import Plan from "./components/Plan"
import styles from "./index.module.css"

interface Plan {
    id: number,
    name: string,
    price: number,
    period: "monthly" | "yearly"
}

const plansData = [
    {
        id: 1,
        name: "Basic",
        price: 9,
        period: "monthly",
    },
    {
        id: 2,
        name: "Pro",
        price: 19,
        period: "monthly",
    },
    {
        id: 3,
        name: "Enterprise",
        price: 29,
        period: "monthly",
    },
    {
        id: 4,
        name: "Enterprise",
        price: 299,
        period: "yearly",
    }
]

function Subscriptions() {
    // const OnSaveChangesClick = () => {
    // }

    // const onCancel = () => {
    // }

    return <div>
        <Flex align="center" justify="space-between">
            <PageTitle withoutMb>Subscription Plans</PageTitle>
            {/* <Flex gap={16}>
                <Button onClick={onCancel}>Cancel</Button>
                <Button icon={<CheckOutlined />} type="primary" onClick={OnSaveChangesClick}>Save changes</Button>
            </Flex> */}
        </Flex>
        <Divider />
        <div className={styles.subscriptionPlans}>
            <div></div>
            {plansData.map((plan) => (
                <Plan
                    name={plan.name}
                    key={plan.id}
                    price={plan.price}
                    period={plan.period as "monthly" | "yearly"}
                />
            ))}
        </div>
    </div >

}

export default Subscriptions