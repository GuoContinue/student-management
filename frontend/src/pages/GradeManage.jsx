import React, { useEffect, useState } from 'react'
import {
  Table, Button, Select, Space, Modal, Form, Input,
  message, Popconfirm, Tag, DatePicker, Typography, InputNumber
} from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getGrades, createGrade, updateGrade, deleteGrade, getStudents } from '../api'

const { Title } = Typography
const { Option } = Select

const SUBJECTS = ['高等数学', '程序设计', '数据结构', '算法', '计算机网络', '操作系统', '数据库', '英语']
const EXAM_TYPES = ['月考', '期中', '期末', '模拟']
const typeColors = { '月考': 'default', '期中': 'blue', '期末': 'purple', '模拟': 'orange' }

export default function GradeManage() {
  const [grades, setGrades] = useState([])
  const [students, setStudents] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [params, setParams] = useState({ page: 1, page_size: 10 })
  const [filterStudent, setFilterStudent] = useState(undefined)
  const [filterSubject, setFilterSubject] = useState('')
  const [filterType, setFilterType] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [form] = Form.useForm()

  const fetchGrades = (p = params) => {
    setLoading(true)
    const q = { ...p }
    if (filterStudent) q.student_id = filterStudent
    if (filterSubject) q.subject = filterSubject
    if (filterType) q.exam_type = filterType
    getGrades(q).then(r => { setGrades(r.data.items); setTotal(r.data.total) }).finally(() => setLoading(false))
  }

  const fetchStudents = () =>
    getStudents({ page: 1, page_size: 200 }).then(r => setStudents(r.data.items))

  useEffect(() => { fetchStudents() }, [])
  useEffect(() => { fetchGrades() }, [filterStudent, filterSubject, filterType])

  const openModal = (record = null) => {
    setEditRecord(record)
    if (record) {
      form.setFieldsValue({
        ...record,
        exam_date: record.exam_date ? dayjs(record.exam_date) : null,
      })
    } else {
      form.resetFields()
    }
    setModalOpen(true)
  }

  const handleSave = async () => {
    const values = await form.validateFields()
    const payload = {
      ...values,
      exam_date: values.exam_date ? values.exam_date.format('YYYY-MM-DD') : null,
    }
    if (editRecord) {
      await updateGrade(editRecord.id, payload)
      message.success('更新成功')
    } else {
      await createGrade(payload)
      message.success('录入成功')
    }
    setModalOpen(false)
    fetchGrades()
  }

  const handleDelete = async (id) => {
    await deleteGrade(id)
    message.success('删除成功')
    fetchGrades()
  }

  const scoreColor = (v) => v >= 90 ? '#52c41a' : v >= 60 ? '#1890ff' : '#ff4d4f'

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '学生', dataIndex: 'student_name' },
    { title: '科目', dataIndex: 'subject' },
    {
      title: '分数', dataIndex: 'score',
      render: v => <span style={{ color: scoreColor(v), fontWeight: 700, fontSize: 16 }}>{v}</span>
    },
    {
      title: '考试类型', dataIndex: 'exam_type',
      render: v => <Tag color={typeColors[v] || 'default'}>{v}</Tag>
    },
    { title: '考试日期', dataIndex: 'exam_date' },
    {
      title: '操作', width: 140,
      render: (_, record) => (
        <Space>
          <Button size="small" type="link" onClick={() => openModal(record)}>编辑</Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" type="link" danger>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>成绩管理</Title>

      <Space style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <Select
          placeholder="按学生筛选"
          style={{ width: 160 }}
          value={filterStudent}
          allowClear
          onChange={v => { setFilterStudent(v); setParams(p => ({ ...p, page: 1 })) }}
          showSearch
          optionFilterProp="children"
        >
          {students.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
        </Select>
        <Select
          placeholder="按科目筛选"
          style={{ width: 160 }}
          value={filterSubject || undefined}
          allowClear
          onChange={v => { setFilterSubject(v || ''); setParams(p => ({ ...p, page: 1 })) }}
        >
          {SUBJECTS.map(s => <Option key={s} value={s}>{s}</Option>)}
        </Select>
        <Select
          placeholder="按考试类型"
          style={{ width: 140 }}
          value={filterType || undefined}
          allowClear
          onChange={v => { setFilterType(v || ''); setParams(p => ({ ...p, page: 1 })) }}
        >
          {EXAM_TYPES.map(t => <Option key={t} value={t}>{t}</Option>)}
        </Select>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>录入成绩</Button>
      </Space>

      <Table
        columns={columns}
        dataSource={grades}
        rowKey="id"
        loading={loading}
        pagination={{
          current: params.page,
          pageSize: params.page_size,
          total,
          showSizeChanger: true,
          showTotal: t => `共 ${t} 条`,
          onChange: (page, page_size) => {
            const p = { ...params, page, page_size }
            setParams(p)
            fetchGrades(p)
          }
        }}
      />

      <Modal
        title={editRecord ? '编辑成绩' : '录入成绩'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="student_id" label="学生" rules={[{ required: true, message: '请选择学生' }]}>
            <Select showSearch optionFilterProp="children" placeholder="请选择学生">
              {students.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="subject" label="科目" rules={[{ required: true }]}>
            <Select placeholder="请选择科目">
              {SUBJECTS.map(s => <Option key={s} value={s}>{s}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="score" label="分数" rules={[{ required: true, message: '请输入分数' }]}>
            <InputNumber min={0} max={100} step={0.5} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="exam_type" label="考试类型" rules={[{ required: true }]}>
            <Select>
              {EXAM_TYPES.map(t => <Option key={t} value={t}>{t}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="exam_date" label="考试日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
