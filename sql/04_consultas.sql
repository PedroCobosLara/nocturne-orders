-- Consultas que alimentan el panel de Nocturne Orders

-- 1. Tarjetas de estadísticas
SELECT COUNT(*)                                   AS pedidos,
       NVL(SUM(total), 0)                         AS ventas,
       ROUND(NVL(AVG(total), 0), 2)               AS ticket_medio,
       COUNT(CASE WHEN estado IN ('pendiente', 'en_produccion') THEN 1 END) AS por_enviar
  FROM pedidos;

-- 2. Prendas más vendidas (las 5 primeras)
SELECT *
  FROM (SELECT prenda, SUM(unidades) AS uds
          FROM pedidos
         GROUP BY prenda
         ORDER BY uds DESC)
 WHERE ROWNUM <= 5;

-- 3. Tabla de pedidos con filtros (si un filtro viene vacío, no se aplica)
SELECT numero, TO_CHAR(fecha, 'DD/MM/YYYY') AS fecha, cliente, prenda, unidades, total, estado
  FROM pedidos
 WHERE (estado = :estado OR :estado IS NULL)
   AND (fecha >= TO_DATE(:desde, 'YYYY-MM-DD') OR :desde IS NULL)
   AND (fecha <= TO_DATE(:hasta, 'YYYY-MM-DD') OR :hasta IS NULL)
   AND (:q IS NULL OR LOWER(numero || ' ' || cliente || ' ' || prenda) LIKE '%' || LOWER(:q) || '%')
 ORDER BY fecha DESC;

-- 4. Ventas por mes
SELECT TO_CHAR(fecha, 'YYYY-MM') AS mes, COUNT(*) AS pedidos, SUM(total) AS ventas
  FROM pedidos
 GROUP BY TO_CHAR(fecha, 'YYYY-MM')
 ORDER BY mes;

-- 5. Probar los procedimientos y la función PL/SQL
SET SERVEROUTPUT ON
BEGIN
  cambiar_estado('#1011', 'en_produccion');
  COMMIT;
END;
/
SELECT ticket_medio FROM dual;
SELECT ticket_medio('entregado') AS ticket_entregados FROM dual;
EXEC resumen_ventas;
