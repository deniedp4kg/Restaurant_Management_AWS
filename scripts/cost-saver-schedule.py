#!/usr/bin/env python3
"""
AWS Cost-Saver Automation Script
Author: Thành - Cloud & DevSecOps Lead
Purpose: Ensures AWS bill strictly adheres to the $10/month cap by automatically
         stopping EC2 and RDS instances outside business hours (e.g., 23:00 - 07:00).
"""

import boto3
import sys
import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("CostSaver")

REGION = "ap-southeast-1"
EC2_TAG_FILTER = [{"Name": "tag:Project", "Values": ["SmartKitchen-Inventory"]}]
RDS_INSTANCE_ID = "smart-kitchen-postgres-dev"

def stop_resources():
    logger.info("Initiating Nightly Cost-Saver: Stopping non-production resources...")
    ec2 = boto3.client("ec2", region_name=REGION)
    rds = boto3.client("rds", region_name=REGION)

    # 1. Stop EC2 Instances
    try:
        response = ec2.describe_instances(Filters=EC2_TAG_FILTER)
        instance_ids = []
        for reservation in response.get("Reservations", []):
            for instance in reservation.get("Instances", []):
                if instance["State"]["Name"] == "running":
                    instance_ids.append(instance["InstanceId"])

        if instance_ids:
            logger.info(f"Stopping EC2 Instances: {instance_ids}")
            ec2.stop_instances(InstanceIds=instance_ids)
            logger.info("EC2 Instances stop command issued successfully.")
        else:
            logger.info("No running EC2 instances found matching project tags.")
    except Exception as e:
        logger.error(f"Error stopping EC2 instances: {e}")

    # 2. Stop RDS PostgreSQL Instance
    try:
        db = rds.describe_db_instances(DBInstanceIdentifier=RDS_INSTANCE_ID)
        status = db["DBInstances"][0]["DBInstanceStatus"]
        if status == "available":
            logger.info(f"Stopping RDS Instance: {RDS_INSTANCE_ID}")
            rds.stop_db_instance(DBInstanceIdentifier=RDS_INSTANCE_ID)
            logger.info("RDS Instance stop command issued successfully.")
        else:
            logger.info(f"RDS Instance {RDS_INSTANCE_ID} is currently in '{status}' state. No action needed.")
    except Exception as e:
        logger.error(f"Error stopping RDS instance: {e}")

def start_resources():
    logger.info("Initiating Morning Wakeup: Starting development resources...")
    ec2 = boto3.client("ec2", region_name=REGION)
    rds = boto3.client("rds", region_name=REGION)

    # 1. Start RDS PostgreSQL Instance first (takes ~3-5 mins)
    try:
        db = rds.describe_db_instances(DBInstanceIdentifier=RDS_INSTANCE_ID)
        status = db["DBInstances"][0]["DBInstanceStatus"]
        if status == "stopped":
            logger.info(f"Starting RDS Instance: {RDS_INSTANCE_ID}")
            rds.start_db_instance(DBInstanceIdentifier=RDS_INSTANCE_ID)
            logger.info("Waiting for RDS to become available before starting EC2...")
            waiter = rds.get_waiter("db_instance_available")
            waiter.wait(DBInstanceIdentifier=RDS_INSTANCE_ID)
            logger.info("RDS PostgreSQL is now AVAILABLE.")
        else:
            logger.info(f"RDS Instance {RDS_INSTANCE_ID} is in '{status}' state.")
    except Exception as e:
        logger.error(f"Error starting RDS instance: {e}")

    # 2. Start EC2 Instances
    try:
        response = ec2.describe_instances(Filters=EC2_TAG_FILTER)
        instance_ids = []
        for reservation in response.get("Reservations", []):
            for instance in reservation.get("Instances", []):
                if instance["State"]["Name"] == "stopped":
                    instance_ids.append(instance["InstanceId"])

        if instance_ids:
            logger.info(f"Starting EC2 Instances: {instance_ids}")
            ec2.start_instances(InstanceIds=instance_ids)
            logger.info("EC2 Instances start command issued successfully.")
        else:
            logger.info("No stopped EC2 instances found matching project tags.")
    except Exception as e:
        logger.error(f"Error starting EC2 instances: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1].lower() == "start":
        start_resources()
    else:
        stop_resources()
