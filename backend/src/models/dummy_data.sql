USE vijay_grocery;

-- Clear existing data if needed (Optional)
-- DELETE FROM order_items;
-- DELETE FROM orders;
-- DELETE FROM product_variations;
-- DELETE FROM products;
-- DELETE FROM categories;

-- Insert Categories
INSERT INTO categories (id, name, image, description) VALUES
(1, 'Fresh Fruits', 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&q=80&w=400', 'Organic and fresh fruits from local farms'),
(2, 'Vegetables', 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=400', 'Seasonal and fresh vegetables'),
(3, 'Dairy & Eggs', 'https://images.unsplash.com/photo-1528750955925-50f6a03bb048?auto=format&fit=crop&q=80&w=400', 'Fresh milk, butter, cheese and eggs'),
(4, 'Bakery', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400', 'Freshly baked bread, biscuits and cakes'),
(5, 'Snacks & Beverages', 'https://images.unsplash.com/photo-1599490659223-ef37659c3a37?auto=format&fit=crop&q=80&w=400', 'Tea, coffee, chips and healthy snacks');

-- Insert Products
INSERT INTO products (id, category_id, name, description, price, stock, image, tags) VALUES
(1, 1, 'Shimla Apples', 'Fresh and juicy red apples from Shimla orchards.', 180.00, 50, 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=400', 'apple,fruit,sweet'),
(2, 1, 'Organic Bananas', 'Naturally ripened organic bananas.', 60.00, 100, 'https://images.unsplash.com/photo-1571771894821-ad9902ed1202?auto=format&fit=crop&q=80&w=400', 'banana,fruit,healthy'),
(3, 2, 'Fresh Spinach', 'Green leafy spinach directly from farms.', 40.00, 30, 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=400', 'spinach,veg,green'),
(4, 2, 'Red Onions', 'High quality onions for daily cooking.', 35.00, 200, 'https://images.unsplash.com/photo-1508747703725-71977713d542?auto=format&fit=crop&q=80&w=400', 'onion,veg,cooking'),
(5, 3, 'Full Cream Milk', 'Pasteurized full cream milk for daily use.', 65.00, 80, 'https://images.unsplash.com/photo-1550583760-d8ccf2d71615?auto=format&fit=crop&q=80&w=400', 'milk,dairy,fresh'),
(6, 4, 'Whole Wheat Bread', 'Soft and healthy whole wheat bread.', 45.00, 25, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400', 'bread,bakery,wheat');

-- Insert Product Variations
INSERT INTO product_variations (product_id, name, price, stock) VALUES
(1, '1kg Pack', 180.00, 30),
(1, '2kg Pack', 340.00, 20),
(2, '1 Dozen', 60.00, 60),
(2, 'Half Dozen', 35.00, 40),
(3, '250g Bunch', 40.00, 30),
(4, '1kg', 35.00, 150),
(4, '5kg bag', 160.00, 50),
(5, '500ml', 35.00, 40),
(5, '1 Liter', 65.00, 40);
