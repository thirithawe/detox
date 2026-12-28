package com.aquabloom.detox.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class StoredProcedureInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(StoredProcedureInitializer.class);

    private final JdbcTemplate jdbcTemplate;

    public StoredProcedureInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        try {
            ensureProcedure("sp_daily_sales_report", """
                CREATE PROCEDURE sp_daily_sales_report(
                    IN p_start_date DATE,
                    IN p_end_date DATE
                )
                BEGIN
                    DECLARE v_start DATE;
                    DECLARE v_end DATE;

                    SET v_start = COALESCE(p_start_date, DATE_SUB(CURDATE(), INTERVAL 30 DAY));
                    SET v_end = COALESCE(p_end_date, CURDATE());

                    SELECT
                        DATE(o.order_date) AS sale_date,
                        COUNT(o.id) AS total_orders,
                        COALESCE(SUM(oi_sum.item_qty), 0) AS total_items_sold,
                        CAST(COALESCE(SUM(o.total_amount), 0) AS DECIMAL(12, 2)) AS total_revenue,
                        CAST(COALESCE(AVG(o.total_amount), 0) AS DECIMAL(12, 2)) AS avg_order_value
                    FROM orders o
                    LEFT JOIN (
                        SELECT order_id, SUM(quantity) AS item_qty
                        FROM order_items
                        GROUP BY order_id
                    ) oi_sum ON oi_sum.order_id = o.id
                    WHERE o.status <> 'CANCELLED'
                      AND DATE(o.order_date) BETWEEN v_start AND v_end
                    GROUP BY DATE(o.order_date)
                    ORDER BY sale_date ASC;
                END
            """);

            ensureProcedure("sp_monthly_sales_report", """
                CREATE PROCEDURE sp_monthly_sales_report(
                    IN p_year INT
                )
                BEGIN
                    DECLARE v_year INT;
                    SET v_year = COALESCE(p_year, YEAR(CURDATE()));

                    SELECT
                        YEAR(o.order_date) AS sales_year,
                        MONTH(o.order_date) AS sales_month,
                        DATE_FORMAT(MIN(o.order_date), '%Y-%m') AS month_label,
                        MONTHNAME(MIN(o.order_date)) AS month_name,
                        COUNT(o.id) AS total_orders,
                        COALESCE(SUM(oi_sum.item_qty), 0) AS total_items_sold,
                        CAST(COALESCE(SUM(o.total_amount), 0) AS DECIMAL(12, 2)) AS total_revenue
                    FROM orders o
                    LEFT JOIN (
                        SELECT order_id, SUM(quantity) AS item_qty
                        FROM order_items
                        GROUP BY order_id
                    ) oi_sum ON oi_sum.order_id = o.id
                    WHERE o.status <> 'CANCELLED'
                      AND YEAR(o.order_date) = v_year
                    GROUP BY YEAR(o.order_date), MONTH(o.order_date)
                    ORDER BY sales_month ASC;
                END
            """);

            ensureProcedure("sp_product_sales_report", """
                CREATE PROCEDURE sp_product_sales_report(
                    IN p_start_date DATE,
                    IN p_end_date DATE
                )
                BEGIN
                    DECLARE v_start DATE;
                    DECLARE v_end DATE;

                    SET v_start = COALESCE(p_start_date, DATE_SUB(CURDATE(), INTERVAL 30 DAY));
                    SET v_end = COALESCE(p_end_date, CURDATE());

                    SELECT
                        oi.product_id AS product_id,
                        oi.product_name AS product_name,
                        c.name AS category_name,
                        SUM(oi.quantity) AS total_quantity_sold,
                        CAST(ROUND(AVG(oi.unit_price), 2) AS DECIMAL(10, 2)) AS unit_price,
                        CAST(SUM(oi.subtotal) AS DECIMAL(12, 2)) AS total_revenue,
                        COUNT(DISTINCT o.id) AS order_count
                    FROM order_items oi
                    INNER JOIN orders o ON o.id = oi.order_id
                    INNER JOIN products p ON p.id = oi.product_id
                    INNER JOIN categories c ON c.id = p.category_id
                    WHERE o.status <> 'CANCELLED'
                      AND DATE(o.order_date) BETWEEN v_start AND v_end
                    GROUP BY oi.product_id, oi.product_name, c.name
                    ORDER BY total_revenue DESC, total_quantity_sold DESC;
                END
            """);

            ensureProcedure("sp_order_summary_report", """
                CREATE PROCEDURE sp_order_summary_report(
                    IN p_start_date DATE,
                    IN p_end_date DATE
                )
                BEGIN
                    DECLARE v_start DATE;
                    DECLARE v_end DATE;

                    SET v_start = COALESCE(p_start_date, DATE_SUB(CURDATE(), INTERVAL 30 DAY));
                    SET v_end = COALESCE(p_end_date, CURDATE());

                    SELECT
                        o.id AS order_id,
                        o.order_number AS order_number,
                        o.order_date AS order_date,
                        u.name AS customer_name,
                        o.receiver_name AS receiver_name,
                        o.receiver_phone AS receiver_phone,
                        o.status AS status,
                        o.payment_method AS payment_method,
                        COALESCE(pay.payment_status, 'PENDING') AS payment_status,
                        COALESCE(oi_sum.total_items, 0) AS total_items,
                        CAST(o.total_amount AS DECIMAL(12, 2)) AS total_amount
                    FROM orders o
                    INNER JOIN users u ON u.id = o.user_id
                    LEFT JOIN payments pay ON pay.order_id = o.id
                    LEFT JOIN (
                        SELECT order_id, SUM(quantity) AS total_items
                        FROM order_items
                        GROUP BY order_id
                    ) oi_sum ON oi_sum.order_id = o.id
                    WHERE o.status <> 'CANCELLED'
                      AND DATE(o.order_date) BETWEEN v_start AND v_end
                    ORDER BY o.order_date DESC, o.id DESC;
                END
            """);
        } catch (Exception ex) {
            log.warn("Could not auto-initialize stored procedures: {}", ex.getMessage());
        }
    }

    private void ensureProcedure(String name, String createSql) {
        jdbcTemplate.execute("DROP PROCEDURE IF EXISTS " + name);
        jdbcTemplate.execute(createSql);
        log.info("Initialized MySQL stored procedure: {}", name);
    }
}
