-- 学生管理系统数据库初始化
CREATE DATABASE IF NOT EXISTS student_management DEFAULT CHARSET utf8mb4;
USE student_management;

-- 班级表
CREATE TABLE IF NOT EXISTS classes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL COMMENT '班级名称',
    grade_level VARCHAR(20) NOT NULL COMMENT '年级',
    head_teacher VARCHAR(50) DEFAULT '' COMMENT '班主任',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='班级表';

-- 学生表
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL COMMENT '姓名',
    gender ENUM('男', '女') NOT NULL DEFAULT '男' COMMENT '性别',
    age INT DEFAULT 18 COMMENT '年龄',
    phone VARCHAR(20) DEFAULT '' COMMENT '电话',
    email VARCHAR(100) DEFAULT '' COMMENT '邮箱',
    class_id INT DEFAULT NULL COMMENT '班级ID',
    enrollment_date DATE DEFAULT NULL COMMENT '入学日期',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生表';

-- 成绩表
CREATE TABLE IF NOT EXISTS grades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL COMMENT '学生ID',
    subject VARCHAR(50) NOT NULL COMMENT '科目',
    score DECIMAL(5,2) NOT NULL COMMENT '分数',
    exam_date DATE DEFAULT NULL COMMENT '考试日期',
    exam_type VARCHAR(20) DEFAULT '月考' COMMENT '考试类型',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='成绩表';

-- 初始数据：班级
INSERT INTO classes (name, grade_level, head_teacher) VALUES
('计算机科学一班', '2024级', '张老师'),
('计算机科学二班', '2024级', '李老师'),
('软件工程一班', '2024级', '王老师');

-- 初始数据：学生
INSERT INTO students (name, gender, age, phone, email, class_id, enrollment_date) VALUES
('张三', '男', 20, '13800138001', 'zhangsan@example.com', 1, '2024-09-01'),
('李四', '女', 19, '13800138002', 'lisi@example.com', 1, '2024-09-01'),
('王五', '男', 21, '13800138003', 'wangwu@example.com', 2, '2024-09-01'),
('赵六', '女', 20, '13800138004', 'zhaoliu@example.com', 2, '2024-09-01'),
('陈七', '男', 19, '13800138005', 'chenqi@example.com', 3, '2024-09-01');

-- 初始数据：成绩
INSERT INTO grades (student_id, subject, score, exam_date, exam_type) VALUES
(1, '高等数学', 85.5, '2025-01-10', '期末'),
(1, '程序设计', 92.0, '2025-01-10', '期末'),
(1, '数据结构', 78.5, '2025-05-15', '期中'),
(2, '高等数学', 90.0, '2025-01-10', '期末'),
(2, '程序设计', 88.5, '2025-01-10', '期末'),
(3, '高等数学', 76.0, '2025-01-10', '期末'),
(3, '数据结构', 82.0, '2025-05-15', '期中'),
(4, '程序设计', 95.0, '2025-01-10', '期末'),
(5, '高等数学', 88.0, '2025-01-10', '期末'),
(5, '数据结构', 91.0, '2025-05-15', '期中');
