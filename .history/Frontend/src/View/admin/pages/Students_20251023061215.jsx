import React, { useEffect, useState } from "react";
import { apiFetch } from "../../../utils/api";
import "./Students.css";
import {
  Table,
  Input,
  Button,
  Modal,
  Spin,
  Popconfirm,
  message,
  Tag,
  List,
} from "antd";
import {
  SearchOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

function Students() {
  // State
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState({ name: "", email: "", phone: "" });
  const [modal, setModal] = useState({
    open: false,
    user: null,
    courses: [],
    payments: [],
    loading: false,
  });

  // Fetch all students
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/admin/users/students");
      setStudents(data);
      setFiltered(data);
    } catch (err) {
      message.error("Không thể tải danh sách học viên.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Search logic
  useEffect(() => {
    let list = students;
    if (search.name)
      list = list.filter((u) =>
        u.name?.toLowerCase().includes(search.name.toLowerCase())
      );
    if (search.email)
      list = list.filter((u) =>
        u.email?.toLowerCase().includes(search.email.toLowerCase())
      );
    if (search.phone)
      list = list.filter((u) =>
        u.phone?.toLowerCase().includes(search.phone.toLowerCase())
      );
    setFiltered(list);
  }, [search, students]);

  // Delete student
  const handleDelete = async (userId) => {
    try {
      await apiFetch(`/admin/user/${userId}`, { method: "DELETE" });
      message.success("Đã xóa học viên.");
      fetchStudents();
    } catch (err) {
      message.error("Không thể xóa học viên: " + err.message);
    }
  };

  // Open modal and fetch details
  const handleView = async (user) => {
    setModal({
      open: true,
      user: null,
      courses: [],
      payments: [],
      loading: true,
    });
    try {
      // User detail (không lấy id)
      const userDetail = await apiFetch(`/admin/user/detail/${user.id}`);
      // Courses đã mua
      const courses = await apiFetch(`/admin/courses/student/${user.id}`);
      // Payments
      const payments = await apiFetch(`/admin/payment/payments/${user.id}`);
      setModal({
        open: true,
        user: userDetail,
        courses: courses,
        payments: payments,
        loading: false,
      });
    } catch (e) {
      message.error("Lỗi khi lấy chi tiết học viên.");
      setModal({ ...modal, loading: false });
    }
  };

  // Table columns
  const columns = [
    {
      title: "Avatar",
      dataIndex: "avatar",
      width: 70,
      render: (avatar) =>
        avatar ? (
          <img
            src={avatar.startsWith("http") ? avatar : `/uploads/${avatar}`}
            alt="avatar"
            style={{
              width: 48,
              height: 48,
              objectFit: "cover",
              borderRadius: "50%",
            }}
          />
        ) : (
          <span style={{ fontSize: 28 }}>👤</span>
        ),
    },
    {
      title: "Tên",
      dataIndex: "name",
      filterDropdown: () => (
        <Input
          placeholder="Tìm tên"
          value={search.name}
          onChange={(e) => setSearch({ ...search, name: e.target.value })}
          style={{ width: 160, marginBottom: 8, display: "block" }}
          allowClear
        />
      ),
      filterIcon: <SearchOutlined />,
      render: (text) => <b>{text}</b>,
    },
    {
      title: "Email",
      dataIndex: "email",
      filterDropdown: () => (
        <Input
          placeholder="Tìm email"
          value={search.email}
          onChange={(e) => setSearch({ ...search, email: e.target.value })}
          style={{ width: 180, marginBottom: 8, display: "block" }}
          allowClear
        />
      ),
      filterIcon: <SearchOutlined />,
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      filterDropdown: () => (
        <Input
          placeholder="Tìm số điện thoại"
          value={search.phone}
          onChange={(e) => setSearch({ ...search, phone: e.target.value })}
          style={{ width: 140, marginBottom: 8, display: "block" }}
          allowClear
        />
      ),
      filterIcon: <SearchOutlined />,
    },
    {
      title: "Ngày sinh",
      dataIndex: "birthday",
      render: (date) =>
        date ? new Date(date).toLocaleDateString("vi-VN") : "Chưa cập nhật",
    },
    {
      title: "Hành động",
      key: "action",
      width: 140,
      render: (_, user) => (
        <>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(user)}
            style={{ marginRight: 4 }}
          >
            Xem
          </Button>
          <Popconfirm
            title="Bạn chắc chắn xóa học viên này?"
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => handleDelete(user.id)}
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <div className="admin-page">
      <h1>Quản lý học viên</h1>
      <div style={{ marginBottom: 20 }}>
        <Button icon={<ReloadOutlined />} onClick={fetchStudents}>
          Làm mới
        </Button>
      </div>
      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          pagination={{ pageSize: 10, showTotal: (total) => `Tổng: ${total}` }}
        />
      </Spin>
      {/* Modal xem chi tiết */}
      <Modal
        open={modal.open}
        onCancel={() => setModal({ ...modal, open: false })}
        title="Thông tin học viên"
        width={700}
        footer={null}
      >
        {modal.loading ? (
          <Spin spinning />
        ) : modal.user ? (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <img
                src={
                  modal.user.avatar
                    ? modal.user.avatar.startsWith("http")
                      ? modal.user.avatar
                      : `/uploads/${modal.user.avatar}`
                    : "/default-avatar.png"
                }
                alt="avatar"
                style={{
                  width: 100,
                  height: 100,
                  objectFit: "cover",
                  borderRadius: "50%",
                  border: "2px solid #1890ff",
                  marginRight: 16,
                }}
              />
              <div>
                <div>
                  <b>Họ tên: </b> {modal.user.name}
                </div>
                <div>
                  <b>Email: </b> {modal.user.email}
                </div>
                <div>
                  <b>Số điện thoại: </b> {modal.user.phone}
                </div>
                <div>
                  <b>Ngày sinh: </b>{" "}
                  {modal.user.birthday
                    ? new Date(modal.user.birthday).toLocaleDateString("vi-VN")
                    : "Chưa cập nhật"}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 24 }}>
              <h3>Khóa học đã mua:</h3>
              {modal.courses && modal.courses.length > 0 ? (
                <List
                  dataSource={modal.courses}
                  renderItem={(course) => (
                    <List.Item>
                      <Tag color="blue">{course.name}</Tag> - Giá:{" "}
                      <b>
                        {course.price?.toLocaleString("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        })}
                      </b>
                    </List.Item>
                  )}
                />
              ) : (
                <span>Chưa mua khóa học nào.</span>
              )}
            </div>
            <div style={{ marginTop: 24 }}>
              <h3>Lịch sử thanh toán:</h3>
              {modal.payments && modal.payments.length > 0 ? (
                <List
                  dataSource={modal.payments}
                  renderItem={(pay) => (
                    <List.Item>
                      <span>
                        <b>Ngày:</b>{" "}
                        {pay.date
                          ? new Date(pay.date).toLocaleDateString("vi-VN")
                          : ""}
                        {" | "}
                        <b>Số tiền:</b>{" "}
                        {pay.amount?.toLocaleString("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        })}
                        {" | "}
                        <b>PTTT:</b> {pay.method}
                      </span>
                    </List.Item>
                  )}
                />
              ) : (
                <span>Chưa có thanh toán nào.</span>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export default Students;
