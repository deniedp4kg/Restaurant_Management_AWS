-- =====================================================================================================
-- SMART KITCHEN & INVENTORY MANAGEMENT SYSTEM - DATABASE SCHEMA (POSTGRESQL)
-- Designed for: Khang (Backend/Data Security) & Nga (Security Dashboard)
-- Author: Thành (Cloud & DevSecOps Lead)
-- =====================================================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Categories
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Ingredients (Master Inventory)
CREATE TABLE IF NOT EXISTS ingredients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL UNIQUE,
    unit VARCHAR(20) NOT NULL, -- 'kg', 'gam', 'lit', 'hop', 'chai', 'bo'
    current_stock NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (current_stock >= 0),
    min_threshold NUMERIC(12, 2) NOT NULL DEFAULT 5.00,
    unit_price NUMERIC(14, 2) DEFAULT 0.00,
    last_inventory_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Inventory Transactions (Stock In / Stock Out / Adjustments)
CREATE TABLE IF NOT EXISTS inventory_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('IN', 'OUT', 'WASTE', 'ADJUSTMENT')),
    quantity NUMERIC(12, 2) NOT NULL,
    balance_after NUMERIC(12, 2) NOT NULL,
    performed_by VARCHAR(100) NOT NULL,
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Purchase Orders (Orders from Store to Suppliers / Kitchen)
CREATE TABLE IF NOT EXISTS purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'PURCHASING', 'RECEIVED', 'PARTIALLY_RECEIVED', 'CANCELLED')),
    total_estimated_amount NUMERIC(14, 2) DEFAULT 0.00,
    total_actual_amount NUMERIC(14, 2) DEFAULT 0.00,
    created_by VARCHAR(100) NOT NULL,
    assigned_buyer VARCHAR(100),
    approved_by VARCHAR(100),
    receipt_image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Purchase Order Items
CREATE TABLE IF NOT EXISTS purchase_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
    ordered_quantity NUMERIC(12, 2) NOT NULL CHECK (ordered_quantity > 0),
    received_quantity NUMERIC(12, 2) DEFAULT 0.00 CHECK (received_quantity >= 0),
    estimated_price NUMERIC(14, 2) DEFAULT 0.00,
    actual_price NUMERIC(14, 2) DEFAULT 0.00,
    unit VARCHAR(20) NOT NULL,
    UNIQUE(order_id, ingredient_id)
);

-- 6. Security Audit Logs (Core for Nga's Security Dashboard & AppSec Compliance)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL, -- e.g., 'LOGIN_SUCCESS', 'LOGIN_FAILED', 'APPROVE_ORDER', 'ADJUST_STOCK'
    entity_name VARCHAR(100) NOT NULL, -- e.g., 'PURCHASE_ORDER', 'INGREDIENT'
    entity_id VARCHAR(100),
    client_ip VARCHAR(45),
    user_agent TEXT,
    old_value JSONB,
    new_value JSONB,
    status VARCHAR(20) DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS', 'FAILURE', 'WARNING')),
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for high-speed queries on Nga's Dashboard and Audit tracking
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ingredients_stock_threshold ON ingredients(current_stock, min_threshold);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX IF NOT EXISTS idx_inventory_tx_ingredient_id ON inventory_transactions(ingredient_id);
CREATE INDEX IF NOT EXISTS idx_purchase_order_items_order_id ON purchase_order_items(order_id);
