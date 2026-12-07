-- Run this ONLY if your database already existed before push notifications
-- were added (schema.sql's CREATE TABLE won't add a column to a table that
-- already exists). A fresh `npm run migrate` on a brand-new database already
-- includes this column and doesn't need this file at all.
--
-- Safe to run more than once? No — MySQL/MariaDB will error with
-- "Duplicate column name" if push_token already exists. That error is
-- harmless and just means this already ran.

ALTER TABLE users ADD COLUMN push_token VARCHAR(255) NULL;
