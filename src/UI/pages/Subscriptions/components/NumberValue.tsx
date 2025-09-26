import {   Dropdown, Flex, InputNumber } from "antd"
import classNames from "classnames"
import React, { useState } from "react"
import styles from "./NumberValue.module.css"
import { Button } from "../../../components/CustomAntdComponents/Button"

const UnlimitedValue = () => {
    return (
        <div className={styles.unlimitedValue}>
            <span>Unlimited</span>
        </div>
    )
}

const Option = ({ checked, icon, label }: { checked: boolean, icon?: React.ReactNode, label?: string }) => {
    return (
        <div className={classNames(styles.option, { [styles.checked]: checked })}>
            {icon}
            <div>{label}</div>
        </div>
    )
}

export const NumberValue = ({ value, isEditable }: { value: number | null; isEditable: boolean }) => {
    const [isUnlimited, setIsUnlimited] = useState<boolean>(value === null)
    const [numberValue, setNumberValue] = useState<number>(value || 0)
    const [inputValue, setInputValue] = useState<number>(value || 0)

    const handleNumberChange = (val: number | null) => {
        setInputValue(val || 0)
        setIsUnlimited(false)
    }

    const handleUnlimitedClick = () => {
        setIsUnlimited(true)
    }

    const items = [
        {
            key: 'number',
            label: (
                <div onClick={(e) => e.stopPropagation()}>
                    <Option 
                        checked={!isUnlimited} 
                        icon={
                            <Flex align="center" gap="8px">
                                <InputNumber 
                                    style={{width: '100%'}}
                                    size="middle" 
                                    value={inputValue} 
                                    onChange={handleNumberChange}
                                    onClick={(e) => e.stopPropagation()}
                                    onFocus={(e) => e.stopPropagation()}
                                />
                                <Button
                                    type="primary" 
                                    size="small" 
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setNumberValue(inputValue)
                                        setIsUnlimited(false)
                                    
                                    }}
                                    >
                                    Set number
                                </Button>
                            </Flex>
                        } 
                    />
                </div>
            ),
            onClick: () => setIsUnlimited(false)
        },
        {
            key: 'unlimited',
            label: <Option
                label="Unlimited"
                checked={isUnlimited}
            />,
            onClick: handleUnlimitedClick
        }
    ]

    const displayValue = () => {
        if (isUnlimited) {
            return <UnlimitedValue />
        }
        if (numberValue === 0) {
            return <span className={styles.dashDisplay}>-</span>
        }
        return <span className={styles.numberDisplay}>{numberValue}</span>
    }

    if (isEditable) {
        return (
            <Dropdown menu={{ items }} placement="bottom" trigger={['click']}>
                <div className={classNames(styles.wrapper, { [styles.editable]: isEditable })}>
                    {displayValue()}
                </div>
            </Dropdown>
        )
    }

    return (
        <div className={styles.wrapper}>
            {displayValue()}
        </div>
    )
}

export default NumberValue
