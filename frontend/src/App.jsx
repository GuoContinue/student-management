import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { Layout, Menu, Typography } from 'antd'
import {
  DashboardOutlined,
  TeamOutlined,
  BookOutlined,
  TrophyOutlined,
} from '@ant-design/icons'
import Dashboard from './pages/Dashboard'
import StudentList from './pages/StudentList'
import ClassManage from './pages/ClassManage'
import GradeManage from './pages/GradeManage'

const { Sider, Header, Content } = Layout
const { Title } = Typography

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: <Link to="/">数据看板</Link> },
  { key: '/students', icon: <TeamOutlined />, label: <Link to="/students">学生管理</Link> },
  { key: '/classes', icon: <BookOutlined />, label: <Link to="/classes">班级管理</Link> },
  { key: '/grades', icon: <TrophyOutlined />, label: <Link to="/grades">成绩管理</Link> },
]

function AppLayout() {
  const location = useLocation()
  const selectedKey = location.pathname === '/' ? '/' :
    menuItems.find(m => m.key !== '/' && location.pathname.startsWith(m.key))?.key || '/'

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={220}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid #303030' }}>
          <Title level={4} style={{ color: '#fff', margin: 0, fontSize: 16 }}>
            🎓 学生管理系统
          </Title>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,.08)' }}>
          <Title level={5} style={{ margin: 0, lineHeight: '64px', color: '#333' }}>
            {menuItems.find(m => m.key === selectedKey)?.label?.props?.children || '学生管理系统'}
          </Title>
        </Header>
        <Content style={{ margin: 24, minHeight: 360 }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<StudentList />} />
            <Route path="/classes" element={<ClassManage />} />
            <Route path="/grades" element={<GradeManage />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}
