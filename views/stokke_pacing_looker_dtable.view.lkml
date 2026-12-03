# The name of this view in Looker is "Stokke Pacing Looker Dtable"
view: stokke_pacing_looker_dtable {
  # The sql_table_name parameter indicates the underlying database table
  # to be used for all fields in this view.
  sql_table_name: "DBO"."Stokke_Pacing_Looker_dtable" ;;

  # No primary key is defined for this view. In order to join this view in an Explore,
  # define primary_key: yes on a dimension that has no repeated values.

    # Here's what a typical dimension looks like in LookML.
    # A dimension is a groupable field that can be used to filter query results.
    # This dimension will be called "Account" in Explore.

  dimension: account {
    type: string
    sql: ${TABLE}."Account" ;;
  }

  dimension: account_id {
    type: string
    sql: ${TABLE}."Account_ID" ;;
  }

  dimension: ad_group {
    type: string
    sql: ${TABLE}."AdGroup" ;;
  }

  dimension: ad_group_id {
    type: string
    sql: ${TABLE}."AdGroup_ID" ;;
  }

  dimension: available_clicks {
    type: number
    sql: ${TABLE}."Available_Clicks" ;;
  }

  dimension: available_impressions {
    type: number
    sql: ${TABLE}."Available_Impressions" ;;
  }

  dimension: brand_non_brand {
    type: string
    sql: ${TABLE}."Brand_Non_Brand" ;;
  }

  dimension: budget {
    type: number
    sql: ${TABLE}."Budget" ;;
  }

  dimension: budget_line_item {
    type: string
    sql: ${TABLE}."Budget_Line_Item" ;;
  }

  dimension: campaign {
    type: string
    sql: ${TABLE}."Campaign" ;;
  }

  dimension: campaign_id {
    type: string
    sql: ${TABLE}."Campaign_ID" ;;
  }

  dimension: channel {
    type: string
    sql: ${TABLE}."Channel" ;;
  }

  dimension: click_through_conversions {
    type: number
    sql: ${TABLE}."Click_Through_Conversions" ;;
  }

  dimension: clicks {
    type: number
    sql: ${TABLE}."Clicks" ;;
  }

  dimension: client {
    type: string
    sql: ${TABLE}."Client" ;;
  }

  dimension: client_id {
    type: string
    sql: ${TABLE}."Client_ID" ;;
  }

  dimension: conversion_type {
    type: string
    sql: ${TABLE}."Conversion_Type" ;;
  }

  dimension: cost {
    type: number
    sql: ${TABLE}."Cost" ;;
  }
  # Dates and timestamps can be represented in Looker using a dimension group of type: time.
  # Looker converts dates and timestamps to the specified timeframes within the dimension group.

  dimension_group: date {
    type: time
    timeframes: [raw, date, week, month, quarter, year]
    convert_tz: no
    datatype: date
    sql: ${TABLE}."Date" ;;
  }

  dimension: device {
    type: string
    sql: ${TABLE}."Device" ;;
  }

  dimension: granularity {
    type: string
    sql: ${TABLE}."Granularity" ;;
  }

  dimension: impressions {
    type: number
    sql: ${TABLE}."Impressions" ;;
  }

  dimension: keyword {
    type: string
    sql: ${TABLE}."Keyword" ;;
  }

  dimension: keyword_match_type {
    type: string
    sql: ${TABLE}."Keyword_Match_Type" ;;
  }

  dimension: media_channel {
    type: string
    sql: ${TABLE}."Media_Channel" ;;
  }

  dimension: publisher {
    type: string
    sql: ${TABLE}."Publisher" ;;
  }

  dimension: revenue {
    type: number
    sql: ${TABLE}."Revenue" ;;
  }

  dimension: search_impressions_lost_to_budget {
    type: number
    sql: ${TABLE}."Search_Impressions_Lost_to_Budget" ;;
  }

  dimension: search_impressions_lost_to_rank {
    type: number
    sql: ${TABLE}."Search_Impressions_Lost_to_Rank" ;;
  }

  dimension: search_term {
    type: string
    sql: ${TABLE}."Search_Term" ;;
  }

  dimension: segment_1 {
    type: string
    sql: ${TABLE}."Segment_1" ;;
  }

  dimension: segment_2 {
    type: string
    sql: ${TABLE}."Segment_2" ;;
  }

  dimension: segment_3 {
    type: string
    sql: ${TABLE}."Segment_3" ;;
  }

  dimension: source {
    type: string
    sql: ${TABLE}."Source" ;;
  }

  dimension: total_conversions {
    type: number
    sql: ${TABLE}."Total_Conversions" ;;
  }

  dimension: view_through_conversions {
    type: number
    sql: ${TABLE}."View_Through_Conversions" ;;
  }
  measure: count {
    type: count
  }
}
