-- Nocturne Orders · Procedimientos y funciones PL/SQL

-- Inserta un pedido o, si ya existe, actualiza sus datos SIN tocar su estado
CREATE OR REPLACE PROCEDURE importar_pedido (
  p_numero   VARCHAR2,
  p_cliente  VARCHAR2,
  p_email    VARCHAR2,
  p_prenda   VARCHAR2,
  p_unidades NUMBER,
  p_total    NUMBER,
  p_fecha    DATE
) AS
BEGIN
  MERGE INTO pedidos p
  USING (SELECT p_numero AS numero FROM dual) o
  ON (p.numero = o.numero)
  WHEN MATCHED THEN
    UPDATE SET p.cliente = p_cliente, p.email = p_email, p.prenda = p_prenda,
               p.unidades = p_unidades, p.total = p_total, p.fecha = p_fecha
  WHEN NOT MATCHED THEN
    INSERT (numero, cliente, email, prenda, unidades, total, fecha)
    VALUES (p_numero, p_cliente, p_email, p_prenda, p_unidades, p_total, p_fecha);
END;
/

-- Cambia el estado de un pedido y avisa si el pedido no existe
CREATE OR REPLACE PROCEDURE cambiar_estado (
  p_numero VARCHAR2,
  p_estado VARCHAR2
) AS
BEGIN
  UPDATE pedidos SET estado = p_estado WHERE numero = p_numero;
  IF SQL%ROWCOUNT = 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'No existe el pedido ' || p_numero);
  END IF;
END;
/

-- Ticket medio de todos los pedidos o solo de los de un estado
CREATE OR REPLACE FUNCTION ticket_medio (p_estado VARCHAR2 DEFAULT NULL)
RETURN NUMBER AS
  v_media NUMBER;
BEGIN
  SELECT NVL(AVG(total), 0)
    INTO v_media
    FROM pedidos
   WHERE p_estado IS NULL OR estado = p_estado;
  RETURN ROUND(v_media, 2);
END;
/

-- Muestra por pantalla el resumen de ventas por estado (usa un cursor FOR)
CREATE OR REPLACE PROCEDURE resumen_ventas AS
BEGIN
  FOR r IN (SELECT estado, COUNT(*) AS n, SUM(total) AS ventas
              FROM pedidos
             GROUP BY estado
             ORDER BY estado) LOOP
    DBMS_OUTPUT.PUT_LINE(RPAD(r.estado, 15) || LPAD(r.n, 3) || ' pedidos   '
                         || TO_CHAR(r.ventas, 'FM99990D00') || ' EUR');
  END LOOP;
END;
/
