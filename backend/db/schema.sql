-- Mutech Store — database schema
-- Import via: mysql -u root -p mutech_store < schema.sql
-- (or through phpMyAdmin: create the `mutech_store` database, then Import this file)

SET NAMES utf8mb4;

-- Admin/staff accounts. No public signup route exists for this table on
-- purpose — accounts are created directly in the database or by another
-- admin, matching "we upload devices, sellers don't get accounts."
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Buyer accounts. These CAN self-register — an account is only required for
-- bookmarking; browsing and the WhatsApp cart flow don't need one.
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  push_token VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS devices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category ENUM('laptops','macbooks','iphones','androids','accessories') NOT NULL,
  condition_tier ENUM('New','Refurbished','Secondhand') NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2) NULL,
  description TEXT,
  specs JSON NULL,                     -- e.g. ["M3 Pro chip","18GB RAM","512GB SSD"]
  location VARCHAR(150) NOT NULL,      -- where the physical unit currently is
  rating DECIMAL(2,1) NOT NULL DEFAULT 4.5,
  reviews INT NOT NULL DEFAULT 0,
  ownership ENUM('own','consignment') NOT NULL DEFAULT 'own',
  status ENUM('available','pending','sold') NOT NULL DEFAULT 'available',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- One row per uploaded slot (1-6). A device can have as few as 3 rows
-- (the required slots) or up to 6.
CREATE TABLE IF NOT EXISTS device_photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id INT NOT NULL,
  slot TINYINT NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  UNIQUE KEY unique_device_slot (device_id, slot)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS bookmarks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  device_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_device (user_id, device_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Public intake form for people who want Mutech Store to sell their
-- device on commission. Admin reviews these and, on approval, creates the
-- real `devices` listing (with proper 6-slot photos) separately.
CREATE TABLE IF NOT EXISTS seller_applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  device_name VARCHAR(150) NOT NULL,
  category VARCHAR(50),
  condition_tier VARCHAR(50),
  asking_price DECIMAL(10,2),
  location VARCHAR(150),
  description TEXT,
  reference_photo_path VARCHAR(255),
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
