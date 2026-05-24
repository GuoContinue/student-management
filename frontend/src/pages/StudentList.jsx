import React, { useEffect, useState } from 'react'
import {
  Table, Button, Input, Select, Space, Modal, Form,
  message, Popconfirm, Tag, DatePicker, Typography
} from 'antd'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getStudents, createStudent, updateStudent, deleteStudent, getClasses } from '../api'

const { Title } = Typography
const { Option } = Select

export default function StudentList() {
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [params, setParams] = useState({ page: 1, page_size: 10, keyword: '', class_id: undefined })
  const [modalOpen, setModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [form] = Form.useForm()

  const fetchStudents = (p = params) => {
    setLoading(true)
    const query = { ...p }
    if (!query.class_id) delete query.class_id
    if (!query.keyword) delete query.keyword
    getStudents(query)
      .then(r => { setStudents(r.data.items); setTotal(r.data.total) })
      .finally(() => setLoading(false))
  }

  const fetchClasses = () => getClasses().then(r => setClasses(r.data))

  useEffect(() => { fetchStudents(); fetchClasses() }, [])

  const openModal = (record = null) => {
    setEditRecord(record)
    if (record) {
      form.setFieldsValue({
        ...record,
        enrollment_date: record.enrollment_date ? dayjs(record.enrollment_date) : null,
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
      enrollment_date: values.enrollment_date ? values.enrollment_date.format('YYYY-MM-DD') : null,
    }
    if (editRecord) {
      await updateStudent(editRecord.id, payload)
      message.success('更新成功')
    } else {
      await createStudent(payload)
      message.success('新增成功')
    }
    setModalOpen(false)
    fetchStudents()
  }

  const handleDelete = async (id) => {
    await deleteStudent(id)
    message.success('删除成功')
    fetchStudents()
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '姓名', dataIndex: 'name' },
    {
      title: '性别', dataIndex: 'gender', width: 70,
      render: g => <Tag color={g === '男' ? 'blue' : 'pink'}>{g}</Tag>
    },
    { title: '年龄', dataIndex: 'age', width: 70 },
    { title: '班级', dataIndex: 'class_name' },
    { title: '平均分', dataIndex: 'avg_score',
      render: v => <span style={{ color: v >= 90 ? '#52c41a' : v >= 60 ? '#1890ff' : '#ff4d4f', fontWeight: 600 }}>{v || '-'}</span>
    },
    { title: '电话', dataIndex: 'phone' },
    { title: '入学日期', dataIndex: 'enrollment_date' },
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
      <Title level={4} style={{ marginBottom: 16 }}>学生管理</Title>

      <Space style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder="搜索姓名"
          prefix={<SearchOutlined />}
          style={{ width: 180 }}
          value={params.keyword}
          onChange={e => setParams(p => ({ ...p, keyword: e.target.value }))}
          onPressEnter={() => { const p = { ...params, page: 1 }; setParams(p); fetchStudents(p) }}
          allowClear
          onClear={() => { const p = { ...params, keyword: '', page: 1 }; setParams(p); fetchStudents(p) }}
        />
        <Select
          placeholder="按班级筛选"
          style={{ width: 180 }}
          value={params.class_id}
          allowClear
          onChange={v => { const p = { ...params, class_id: v, page: 1 }; setParams(p); fetchStudents(p) }}
        >
          {classes.map(c => <Option key={c.id} value={c.id}>{c.name}</Option>)}
        </Select>
        <Button
          type="primary"
          icon={<SearchOutlined />}
          onClick={() => { const p = { ...params, page: 1 }; setParams(p); fetchStudents(p) }}
        >搜索</Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>新增学生</Button>
      </Space>

      <Table
        columns={columns}
        dataSource={students}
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
            fetchStudents(p)
          }
        }}
        scroll={{ x: 900 }}
      />

      <Modal
        title={editRecord ? '编辑学生' : '新增学生'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        width={560}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item name="gender" label="性别" rules={[{ required: true }]}>
            <Select>
              <Option value="男">男</Option>
              <Option value="女">女</Option>
            </Select>
          </Form.Item>
          <Form.Item name="age" label="年龄">
            <Input type="number" />
          </Form.Item>
          <Form.Item name="class_id" label="班级">
            <Select allowClear placeholder="请选择班级">
              {classes.map(c => <Option key={c.id} value={c.id}>{c.name}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="phone" label="电话">
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input />
          </Form.Item>
          <Form.Item name="enrollment_date" label="入学日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
