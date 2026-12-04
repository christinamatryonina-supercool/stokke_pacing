# Stokke budget pacing (budget input sheet loaded by the Matillion job Client_BudgetPacing).
#
# Source: DWH.DBO."Stokke_BudgetPacing". Every column is VARCHAR with mixed-case quoted names, so each one
# is referenced by its exact quoted name and typed here: dates via TRY_TO_DATE, amounts via
# TRY_TO_NUMBER, so a bad cell becomes null instead of failing the query.
#
# Standalone: used only by the stokke_budget_pacing explore, not joined to anything else.

view: stokke_budget_pacing {
  sql_table_name: DWH.DBO."Stokke_BudgetPacing" ;;

  # ---------- Key

  dimension: row_id {
    primary_key: yes
    hidden: yes
    type: string
    description: "Hash of every column of the row (the sheet has no id column)."
    sql: MD5(
      COALESCE(${TABLE}."Budget_Name", '') || '|' ||
      COALESCE(${TABLE}."Period_Type", '') || '|' ||
      COALESCE(${TABLE}."Start_Date", '') || '|' ||
      COALESCE(${TABLE}."End_Date", '') || '|' ||
      COALESCE(${TABLE}."Dimension_1", '') || '|' ||
      COALESCE(${TABLE}."Dimension_2", '') || '|' ||
      COALESCE(${TABLE}."Dimension_3", '') || '|' ||
      COALESCE(${TABLE}."Dimension_4", '') || '|' ||
      COALESCE(${TABLE}."Dimension_5", '') || '|' ||
      COALESCE(${TABLE}."Dimension_6", '') || '|' ||
      COALESCE(${TABLE}."Dimension_7", '') || '|' ||
      COALESCE(${TABLE}."Dimension_8", '') || '|' ||
      COALESCE(${TABLE}."Dimension_9", '') || '|' ||
      COALESCE(${TABLE}."Dimension_10", '') || '|' ||
      COALESCE(${TABLE}."Dimension_11", '') || '|' ||
      COALESCE(${TABLE}."Dimension_12", '') || '|' ||
      COALESCE(${TABLE}."Budget_Amount", '') || '|' ||
      COALESCE(${TABLE}."Currency", '') || '|' ||
      COALESCE(${TABLE}."Notes", '')
    ) ;;
  }

  # ---------- Budget line

  dimension: budget_name {
    label: "Budget Name"
    description: "Name of the budget line, as written in the sheet."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Budget_Name"), '') ;;
  }

  dimension: period_type {
    label: "Period Type"
    description: "Length of the budget period as written in the sheet, e.g. Monthly or Quarterly."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Period_Type"), '') ;;
  }

  dimension: currency {
    label: "Currency"
    description: "Currency of Budget Amount, as written in the sheet."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Currency"), '') ;;
  }

  dimension: notes {
    label: "Notes"
    description: "Free-text notes from the sheet."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Notes"), '') ;;
  }

  # ---------- Dates (text in the table; unparseable values become null)

  dimension: start_date {
    label: "Start Date"
    description: "First day of the budget period (inclusive)."
    type: date
    datatype: date
    sql: TRY_TO_DATE(TRIM(${TABLE}."Start_Date")) ;;
  }

  dimension: end_date {
    label: "End Date"
    description: "Last day of the budget period (inclusive)."
    type: date
    datatype: date
    sql: TRY_TO_DATE(TRIM(${TABLE}."End_Date")) ;;
  }

  dimension: period_days {
    label: "Period Days"
    description: "Days in the budget period, both ends included. Null if either date is missing or invalid."
    type: number
    sql: DATEDIFF(day, TRY_TO_DATE(TRIM(${TABLE}."Start_Date")), TRY_TO_DATE(TRIM(${TABLE}."End_Date"))) + 1 ;;
  }

  # ---------- Amount (text in the table; thousands separators and $ are ignored)

  dimension: budget_amount {
    label: "Budget Amount"
    description: "Budget for the row's period and segment, in Currency."
    type: number
    sql: TRY_TO_NUMBER(REPLACE(REPLACE(TRIM(${TABLE}."Budget_Amount"), ',', ''), '$', ''), 38, 4) ;;
    value_format_name: decimal_2
  }

  # ---------- Segment dimensions (empty string treated as null)

  dimension: dimension_1 {
    group_label: "Segment Dimensions"
    label: "Dimension 1"
    description: "Segment value 1 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_1"), '') ;;
  }

  dimension: dimension_2 {
    group_label: "Segment Dimensions"
    label: "Dimension 2"
    description: "Segment value 2 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_2"), '') ;;
  }

  dimension: dimension_3 {
    group_label: "Segment Dimensions"
    label: "Dimension 3"
    description: "Segment value 3 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_3"), '') ;;
  }

  dimension: dimension_4 {
    group_label: "Segment Dimensions"
    label: "Dimension 4"
    description: "Segment value 4 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_4"), '') ;;
  }

  dimension: dimension_5 {
    group_label: "Segment Dimensions"
    label: "Dimension 5"
    description: "Segment value 5 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_5"), '') ;;
  }

  dimension: dimension_6 {
    group_label: "Segment Dimensions"
    label: "Dimension 6"
    description: "Segment value 6 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_6"), '') ;;
  }

  dimension: dimension_7 {
    group_label: "Segment Dimensions"
    label: "Dimension 7"
    description: "Segment value 7 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_7"), '') ;;
  }

  dimension: dimension_8 {
    group_label: "Segment Dimensions"
    label: "Dimension 8"
    description: "Segment value 8 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_8"), '') ;;
  }

  dimension: dimension_9 {
    group_label: "Segment Dimensions"
    label: "Dimension 9"
    description: "Segment value 9 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_9"), '') ;;
  }

  dimension: dimension_10 {
    group_label: "Segment Dimensions"
    label: "Dimension 10"
    description: "Segment value 10 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_10"), '') ;;
  }

  dimension: dimension_11 {
    group_label: "Segment Dimensions"
    label: "Dimension 11"
    description: "Segment value 11 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_11"), '') ;;
  }

  dimension: dimension_12 {
    group_label: "Segment Dimensions"
    label: "Dimension 12"
    description: "Segment value 12 from the sheet. Null means the row is not split on this dimension."
    type: string
    sql: NULLIF(TRIM(${TABLE}."Dimension_12"), '') ;;
  }

  dimension: is_account_level {
    label: "Is Account Level"
    description: "Yes when all 12 segment dimensions are empty: the row is a budget for the whole account."
    type: yesno
    sql: ${dimension_1} IS NULL AND ${dimension_2} IS NULL AND ${dimension_3} IS NULL AND ${dimension_4} IS NULL AND ${dimension_5} IS NULL AND ${dimension_6} IS NULL AND ${dimension_7} IS NULL AND ${dimension_8} IS NULL AND ${dimension_9} IS NULL AND ${dimension_10} IS NULL AND ${dimension_11} IS NULL AND ${dimension_12} IS NULL ;;
  }

  # ---------- Measures

  measure: row_count {
    label: "Row Count"
    description: "Number of budget rows."
    type: count
  }

  measure: total_budget {
    label: "Total Budget"
    description: "Sum of Budget Amount. Rows in different currencies or overlapping periods should not be added together."
    type: sum
    sql: ${budget_amount} ;;
    value_format_name: decimal_2
  }
}
