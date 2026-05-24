import React, { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Typography, Spin, Table } from 'antd'
import {
  TeamOutlined, BookOutlined, TrophyOutlined, BarChartOutlined
} from '@ant-design/icons'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { getStudentStats } from '../api'

const { Title } = Typography
const COLORS = ['#1890ff', '#ff4d4f']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStudentStats()
      .then(r => setStats(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spin size="large" style={{ display: 'block', marginTop: 60 }} />

  const genderData = stats
    ? Object.entries(stats.gender_distribution).map(([name, value]) => ({ name, value }))
    : []

  const topData = stats?.top_students.map(s => ({
    name: s.name,
    平均分: s.avg_score
  })) || []

  return (
    <div>
      <Title level={4} style={{ marginBottom: 20 }}>数据看板</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="学生总数"
              value={stats?.total_students}
              prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="班级数"
              value={stats?.total_classes}
              prefix={<BookOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="成绩条数"
              value={stats?.total_grades}
              prefix={<TrophyOutlined style={{ color: '#fa8c16' }} />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="全体平均分"
              value={stats?.avg_score}
              precision={2}
              prefix={<BarChartOutlined style={{ color: '#eb2f96' }} />}
              valueStyle={{ color: '#eb2f96' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
        <Col xs={24} md={14}>
          <Card title="成绩排行 TOP 5">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis type="category" dataKey="name" width={60} />
                <Tooltip />
                <Bar dataKey="平均分" fill="#1890ff" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} md={10}>
          <Card title="性别分布">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {genderData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row style={{ marginTop: 20 }}>
        <Col span={24}>
          <Card title="成绩排行榜">
            <Table
              size="small"
              dataSource={stats?.top_students}
              rowKey="id"
              pagination={false}
              columns={[
                { title: '排名', render: (_, __, i) => i + 1, width: 60 },
                { title: '姓名', dataKey: 'name', dataIndex: 'name' },
                { title: '平均分', dataIndex: 'avg_score',
                  render: v => <span style={{ color: '#1890ff', fontWeight: 600 }}>{v}</span> },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
