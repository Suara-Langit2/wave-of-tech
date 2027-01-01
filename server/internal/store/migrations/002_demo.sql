-- Development examples. These accounts have no usable password or login.
INSERT INTO users(id,username,password_hash) VALUES
 (1,'Suara','!disabled-demo-account'),(2,'hanif','!disabled-demo-account'),(3,'langit','!disabled-demo-account');
INSERT INTO topics(id,name,creator_id) VALUES
 (1,'Programming Languages & OOP',1),(2,'Web Development',2),(3,'AI & Machine Learning',3);
INSERT INTO posts(id,title,body,author_id,topic_id) VALUES
 (1,'pertama','Halo',1,1),(2,'kedua','Semua',2,2),(3,'ketiga','Nya',3,3);
INSERT INTO comments(id,body,author_id,post_id) VALUES
 (1,'This example comment is stored in SQLite.',1,2);
