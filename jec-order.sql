DROP DATABASE IF EXISTS jec_order;
CREATE DATABASE jec_order CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE jec_order;

-- 1. 店員
DROP TABLE IF EXISTS employee;
CREATE TABLE employee (
    email VARCHAR(64) PRIMARY KEY,
    name varchar(64) NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,

    job_id INT NOT NULL DEFAULT 0,
    stall_id INT NOT NULL DEFAULT 1,

    pic LONGTEXT NULL, 

    status TINYINT NOT NULL DEFAULT 0,

    create_user VARCHAR(64) NOT NULL,
    update_user VARCHAR(64) NOT NULL,

    create_time DATETIME NOT NULL DEFAULT NOW(),
    update_time DATETIME NOT NULL DEFAULT NOW() ON UPDATE NOW()
) ENGINE=InnoDB;

-- 管理員を追加 (job_id = 1)
INSERT INTO employee(email, name, password, phone, job_id, stall_id, status, create_user, update_user, create_time, update_time)
VALUES ('fukui@jec.ac.jp', '福井', 'e10adc3949ba59abbe56e057f20f883e', '00011110000', 1, 1, 1, 'fukui@jec.ac.jp', 'fukui@jec.ac.jp', '2025-01-01 00:00:00', '2025-01-01 00:00:00');

-------------------------------------------------------------

-- 2. 屋台
DROP TABLE IF EXISTS stall;
CREATE TABLE stall(
    id INT PRIMARY KEY AUTO_INCREMENT,
    name varchar(64) UNIQUE NOT NULL,
    sort INT NOT NULL,
    status TINYINT NOT NULL DEFAULT 1,

    create_user VARCHAR(64) NOT NULL,
    update_user VARCHAR(64) NOT NULL,

    create_time DATETIME NOT NULL DEFAULT NOW(),
    update_time DATETIME NOT NULL DEFAULT NOW() ON UPDATE NOW(),

    -- FK employee
    CONSTRAINT fk_stall_create_user
        FOREIGN KEY (create_user)
        REFERENCES employee(email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 無所属屋台を追加
INSERT INTO stall (id, name, sort, status, create_user, update_user)
VALUES (1, '無所属', 0, 1, 'fukui@jec.ac.jp', 'fukui@jec.ac.jp'); 

ALTER TABLE stall AUTO_INCREMENT = 2;

-- employeeの外部キー制約を追加
ALTER TABLE employee 
ADD CONSTRAINT fk_employee_stall
FOREIGN KEY (stall_id) 
REFERENCES stall(id)
ON DELETE RESTRICT
ON UPDATE CASCADE;

-------------------------------------------------------------

-- 3. 商品
DROP TABLE IF EXISTS dish;
CREATE TABLE dish(
    id INT PRIMARY KEY AUTO_INCREMENT,
    name varchar(64) NOT NULL,
    pic LONGTEXT NULL,
    introduction varchar(255) NOT NULL,
    price INT NOT NULL,
    status TINYINT NOT NULL DEFAULT 1,
    stall_id INT NOT NULL,

    create_user VARCHAR(64) NOT NULL,
    update_user VARCHAR(64) NOT NULL,

    create_time DATETIME NOT NULL DEFAULT NOW(),
    update_time DATETIME NOT NULL DEFAULT NOW() ON UPDATE NOW(),

    -- FK stall
    CONSTRAINT fk_dish_stall 
        FOREIGN KEY (stall_id) 
        REFERENCES stall (id),

    -- FK employee
    CONSTRAINT fk_dish_create_user 
        FOREIGN KEY (create_user) 
        REFERENCES employee (email)
);

-----------------------------------------------------------

-- 4. 風味
DROP TABLE IF EXISTS flavor;
CREATE TABLE flavor(
    id INT PRIMARY KEY AUTO_INCREMENT,
    name varchar(64) NOT NULL,
    dish_id INT NOT NULL,

    -- FK dish
    CONSTRAINT fk_flavor_dish 
        FOREIGN KEY (dish_id) 
        REFERENCES dish (id) 
        ON UPDATE CASCADE 
        ON DELETE CASCADE,
        UNIQUE uk_dish_name (dish_id, name)
);

DROP TABLE IF EXISTS flavor_option;
CREATE TABLE flavor_option(
    id INT PRIMARY KEY AUTO_INCREMENT,
    value varchar(64) NOT NULL,
    flavor_id INT NOT NULL,

    -- FK dish
    CONSTRAINT fk_flavor_option_flavor_id 
        FOREIGN KEY (flavor_id) 
        REFERENCES flavor (id) 
        ON UPDATE CASCADE 
        ON DELETE CASCADE,
        UNIQUE uk_flavor_value (flavor_id, value)
);

-----------------------------------------------------------

-- 5. お客様
drop table if exists user;
create table user(
    email VARCHAR(64) PRIMARY KEY,
    name varchar(64) NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    create_time datetime not null,
    update_time datetime not null
);

-----------------------------------------------------------

-- 6. 注文
DROP TABLE IF EXISTS order;
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,

    email VARCHAR(64) NOT NULL COMMENT '下单时客户邮箱（快照）',
    consignee VARCHAR(50) NULL,
    phone VARCHAR(20) NULL,
    address_detail VARCHAR(255) NULL,

    remark VARCHAR(100) NULL,
    amount INT NOT NULL COMMENT '订单总金额（日元，快照）',
    call_number VARCHAR(50) NULL,

    status TINYINT NOT NULL DEFAULT 1 COMMENT '1待支付 2待接单 3已接单 4配送中 5完成 6取消 7退款',

    order_time DATETIME NOT NULL DEFAULT NOW(),
    checkout_time DATETIME NULL,

    pay_method TINYINT NOT NULL DEFAULT 1 COMMENT '1现金 2PayPay',
    pay_status TINYINT NOT NULL DEFAULT 0 COMMENT '0未支付 1已支付 2退款',

    cancel_reason VARCHAR(255) NULL,
    rejection_reason VARCHAR(255) NULL,
    cancel_time DATETIME NULL,

    delivery_method TINYINT NOT NULL DEFAULT 0 COMMENT '0自取 1配送',
    estimated_delivery_time DATETIME NULL,
    delivery_time_type TINYINT NOT NULL DEFAULT 1 COMMENT '1立即 0指定',
    delivery_time DATETIME NULL,

    KEY idx_order_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 8、订单明细表
drop table if exists order_detail;
create table order_detail (
    id int not null auto_increment,
    order_id int not null,
    name varchar(64) NOT NULL,
    dish_flavor varchar(64) NULL,
    price int not null,
    pic LONGTEXT NULL,
    number int not null,

    primary key (id),

    constraint fk_od_orders
        foreign key (order_id)
        references orders(id)
        on delete cascade
) comment='注文明細';

-- 10、购物车
DROP TABLE IF EXISTS cart;
CREATE TABLE cart (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(64) NOT NULL,
    dish_id INT NOT NULL,
    number INT NOT NULL DEFAULT 1,
    create_time DATETIME NOT NULL DEFAULT NOW(),

    -- 外键约束：关联用户
    CONSTRAINT fk_cart_customer 
        FOREIGN KEY (email) 
        REFERENCES user(email) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,

    -- 外键约束：关联菜品
    CONSTRAINT fk_cart_dish 
        FOREIGN KEY (dish_id) 
        REFERENCES dish(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS cart_flavor;
CREATE TABLE cart_flavor (
    cart_id INT NOT NULL,
    flavor_option_id INT NOT NULL,
    
    -- 复合主键：确保同一条购物车记录不会重复添加同一个口味选项
    PRIMARY KEY (cart_id, flavor_option_id),

    -- 外键约束：关联购物车记录
    CONSTRAINT fk_cf_cart 
        FOREIGN KEY (cart_id) 
        REFERENCES cart(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,

    -- 外键约束：关联口味选项
    CONSTRAINT fk_cf_flavor_option 
        FOREIGN KEY (flavor_option_id) 
        REFERENCES flavor_option(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 11、地址簿
drop table if exists address;
create table address(
    id INT not null auto_increment,
    email VARCHAR(64) not null,
    consignee varchar(50) null,
    phone varchar(20) not null,
    detail varchar(200) null,
    is_default tinyint(1) not null default 0,
    create_time datetime not null,
    update_time datetime not null,

    primary key (id),

    KEY idx_email (email),

    CONSTRAINT fk_address_user
        FOREIGN KEY (email)
        REFERENCES user(email)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);