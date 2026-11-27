-- Nocturne Orders · Oracle SQL
-- Ejecutar con "Run Script" (F5) en Oracle SQL Developer.

-- Secuencia para generar los identificadores
CREATE SEQUENCE seq_pedidos START WITH 1 INCREMENT BY 1 NOCACHE;

CREATE TABLE pedidos (
  id        NUMBER PRIMARY KEY,
  numero    VARCHAR2(10)  NOT NULL UNIQUE,
  cliente   VARCHAR2(120),
  email     VARCHAR2(160),
  prenda    VARCHAR2(160) NOT NULL,
  unidades  NUMBER(4)     DEFAULT 1 NOT NULL CHECK (unidades > 0),
  total     NUMBER(10,2)  DEFAULT 0 NOT NULL CHECK (total >= 0),
  estado    VARCHAR2(15)  DEFAULT 'pendiente' NOT NULL
            CHECK (estado IN ('pendiente', 'en_produccion', 'enviado', 'entregado')),
  fecha     DATE NOT NULL,
  -- El número de pedido tiene que tener el formato #1001 (almohadilla y de 3 a 8 cifras)
  CONSTRAINT ck_numero CHECK (REGEXP_LIKE(numero, '^#[0-9]{3,8}$'))
);

CREATE INDEX idx_pedidos_estado ON pedidos (estado);
CREATE INDEX idx_pedidos_fecha  ON pedidos (fecha);

-- Trigger: si al insertar no se indica el id, se toma el siguiente de la secuencia
CREATE OR REPLACE TRIGGER trg_pedidos_id
BEFORE INSERT ON pedidos
FOR EACH ROW
WHEN (NEW.id IS NULL)
BEGIN
  :NEW.id := seq_pedidos.NEXTVAL;
END;
/
