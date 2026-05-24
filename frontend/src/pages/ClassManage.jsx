import React, { useEffect, useState } from 'react'
import {
  Table, Button, Space, Modal, Form, Input,
  message, Popconfirm, Tag, Typography
} from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { getClasses, createClass, updateClass, deleteClass } from '../api'

const { Title } = Typography

export default function ClassManage() {
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [form] = Form.useForm()

  const fetchClasses = () => {
    setLoading(true)
    getClasses().then(r => setClasses(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { fetchClasses() }, [])

  const openModal = (record = null) => {
    setEditRecord(record)
    if (record) form.setFieldsValue(record)
    else form.resetFields()
    setModalOpen(true)
  }

  const handleSave = async () => {
    const values = await form.validateFields()
    if (editRecord) {
      await updateClass(editRecord.id, values)
      message.success('更新成功')
    } else {
      await createClass(values)
      message.success('新增成功')
    }
    setModalOpen(false)
    fetchClasses()
  }

  const handleDelete = async (id) => {
    await deleteClass(id)
    message.success('删除成功')
    fetchClasses()
  }

  const gradeLevelColors = { '2021级': 'volcano', '2022级': 'orange', '2023级': 'gold', '2024级': 'green', '2025级': 'blue' }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '班级名称', dataIndex: 'name' },
    {
      title: '年级', dataIndex: 'grade_level',
      render: v => <Tag color={gradeLevelColors[v] || 'default'}>{v}</Tag>
    },
    { title: '班主任', dataIndex: 'head_teacher' },
    { title: '学生人数', dataIndex: 'student_count',
      render: v => <span style={{ color: '#1890ff', fontWeight: 600 }}>{v}</span>
    },
    {
      title: '操作', width: 140,
      render: (_, record) => (
        <Space>
          <Button size="small" type="link" onClick={() => openModal(record)}>编辑</Button>
          <Popconfirm title="确认删除？该班级学生不会被删除" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" type="link" danger>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>班级管理</Title>

      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>新增班级</Button>
      </Space>

      <Table
        columns={columns}
        dataSource={classes}
        rowKey="id"
        loading={loading}
        pagination={false}
      />

      <Modal
        title={editRecord ? '编辑班级' : '新增班级'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="班级名称" rules={[{ required: true, message: '请输入班级名称' }]}>
            <Input placeholder="如：计算机科学一班" />
          </Form.Item>
          <Form.Item name="grade_level" label="年级" rules={[{ required: true, message: '请输入年级' }]}>
            <Input placeholder="如：2024级" />
          </Form.Item>
          <Form.Item name="head_teacher" label="班主任">
            <Input placeholder="请输入班主任姓名" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
