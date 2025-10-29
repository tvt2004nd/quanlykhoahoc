import React, { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../utils/api";
import {
  Table,
  Input,
  Button,
  Modal,
  Form,
  Popconfirm,
  message,
  Avatar,
  Tag,
  Space,
} from "antd";
import {
  SearchOutlined,
  EyeOutlined,
  DeleteOutlined,
  DollarCircleOutlined,
  BookOutlined,
  MailOutlined,
  PhoneOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import moment from "moment";
import "./Students.css"; // We'll create this CSS file for styling

const { Search } = Input;

function Students() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentCourses, setStudentCourses] = useState([]);
  const [studentPayments, setStudentPayments] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/admin/users/students");
      setStudents(data);
      setFilteredStudents(data); // Initialize filtered list with all students
    } catch (error) {
      message.error(`Failed to fetch students: ${error.message}`);
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleSearch = (value) => {
    setSearchText(value);
    const lowercasedValue = value.toLowerCase();
    const filtered = students.filter(
      (student) =>
        student.name.toLowerCase().includes(lowercasedValue) ||
        student.email.toLowerCase().includes(lowercasedValue) ||
        (student.phone && student.phone.includes(lowercasedValue))
    );
    setFilteredStudents(filtered);
  };

  const showDetailModal = async (studentId) => {
    setDetailLoading(true);
    setIsDetailModalVisible(true);
    try {
      // Fetch student details
      const studentData = await apiFetch(`/admin/user/detail/${studentId}`);
      setSelectedStudent(studentData);

      // Fetch courses bought by the student
      const coursesData = await apiFetch(`/admin/courses/student/${studentId}`);
      setStudentCourses(coursesData);

      // Fetch payments made by the student
      const paymentsData = await apiFetch(
        `/admin/payment/payments/${studentId}`
      );
      setStudentPayments(paymentsData);
    } catch (error) {
      message.error(`Failed to fetch student details: ${error.message}`);
      console.error("Error fetching student details:", error);
      setSelectedStudent(null);
      setStudentCourses([]);
      setStudentPayments([]);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDetailModalCancel = () => {
    setIsDetailModalVisible(false);
    setSelectedStudent(null);
    setStudentCourses([]);
    setStudentPayments([]);
  };

  const handleDeleteStudent = async (studentId) => {
    try {
      await apiFetch(`/admin/user/delete/${studentId}`, { method: "DELETE" });
      message.success("Student deleted successfully!");
      fetchStudents(); // Refresh the list
    } catch (error) {
      message.error(`Failed to delete student: ${error.message}`);
      console.error("Error deleting student:", error);
    }
  };

  const columns = [
    {
      title: "Avatar",
      dataIndex: "avatar",
      key: "avatar",
      render: (text) => (
        <Avatar src={text ? `http://localhost:8080/uploads/${text}` : ""} />
      ),
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
      filterDropdown: ({
        setSelectedKeys,
        selectedKeys,
        confirm,
        clearFilters,
      }) => (
        <div style={{ padding: 8 }}>
          <Input
            placeholder={`Search Name`}
            value={selectedKeys[0]}
            onChange={(e) =>
              setSelectedKeys(e.target.value ? [e.target.value] : [])
            }
            onPressEnter={() => confirm()}
            style={{ marginBottom: 8, display: "block" }}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
              icon={<SearchOutlined />}
              size="small"
              style={{ width: 90 }}
            >
              Search
            </Button>
            <Button
              onClick={() => clearFilters && clearFilters()}
              size="small"
              style={{ width: 90 }}
            >
              Reset
            </Button>
          </Space>
        </div>
      ),
      filterIcon: (filtered) => (
        <SearchOutlined style={{ color: filtered ? "#1890ff" : undefined }} />
      ),
      onFilter: (value, record) =>
        record.name.toLowerCase().includes(value.toLowerCase()),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      sorter: (a, b) => a.email.localeCompare(b.email),
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Roles",
      dataIndex: "userRoles",
      key: "userRoles",
      render: (userRoles) => (
        <Space>
          {userRoles.map((ur) => (
            <Tag color="blue" key={ur.id}>
              {ur.role.name.replace("ROLE_", "")}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EyeOutlined />}
            onClick={() => showDetailModal(record.id)}
          >
            Details
          </Button>
          <Popconfirm
            title="Are you sure to delete this student?"
            onConfirm={() => handleDeleteStudent(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="danger" icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const courseColumns = [
    {
      title: "Course Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (price) => `$${price.toFixed(2)}`,
    },
  ];

  const paymentColumns = [
    {
      title: "Payment Date",
      dataIndex: "date",
      key: "date",
      render: (date) => moment(date).format("YYYY-MM-DD"),
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      render: (amount) => `$${amount.toFixed(2)}`,
    },
    {
      title: "Method",
      dataIndex: "method",
      key: "method",
    },
    {
      title: "Course Enrolled",
      dataIndex: "enrollment",
      key: "enrollment",
      render: (enrollment) => enrollment?.course?.name || "N/A", // Access course name via enrollment
    },
  ];

  return (
    <div className="admin-page student-management-page">
      <h1>Student Management</h1>

      <div className="toolbar">
        <Search
          placeholder="Search by name, email, or phone"
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          onSearch={handleSearch}
          onChange={(e) => handleSearch(e.target.value)}
          style={{ width: 400 }}
        />
      </div>

      <Table
        columns={columns}
        dataSource={filteredStudents}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        className="students-table"
      />

      <Modal
        title="Student Details"
        visible={isDetailModalVisible}
        onCancel={handleDetailModalCancel}
        footer={null}
        width={800}
        maskClosable={false}
        destroyOnClose={true} // Ensures state is reset when modal closes
      >
        {detailLoading ? (
          <p>Loading student details...</p>
        ) : selectedStudent ? (
          <div className="student-detail-content">
            <div className="student-basic-info">
              <Avatar
                size={100}
                src={
                  selectedStudent.avatar
                    ? `http://localhost:8080/uploads/${selectedStudent.avatar}`
                    : ""
                }
                icon={!selectedStudent.avatar && <EyeOutlined />}
              />
              <h2>{selectedStudent.name}</h2>
              <p>
                <MailOutlined /> {selectedStudent.email}
              </p>
              <p>
                <PhoneOutlined /> {selectedStudent.phone || "N/A"}
              </p>
              <p>
                <CalendarOutlined />{" "}
                {selectedStudent.birthday
                  ? moment(selectedStudent.birthday).format("YYYY-MM-DD")
                  : "N/A"}
              </p>
              <p>
                Roles:{" "}
                {selectedStudent.userRoles.map((ur) => (
                  <Tag color="blue" key={ur.id}>
                    {ur.role.name.replace("ROLE_", "")}
                  </Tag>
                ))}
              </p>
            </div>

            <div className="student-sections">
              <h3>
                <BookOutlined /> Courses Enrolled
              </h3>
              {studentCourses.length > 0 ? (
                <Table
                  columns={courseColumns}
                  dataSource={studentCourses}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ) : (
                <p>No courses enrolled.</p>
              )}

              <h3 style={{ marginTop: "20px" }}>
                <DollarCircleOutlined /> Payment History
              </h3>
              {studentPayments.length > 0 ? (
                <Table
                  columns={paymentColumns}
                  dataSource={studentPayments}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ) : (
                <p>No payment history.</p>
              )}
            </div>
          </div>
        ) : (
          <p>Error: Student data not found.</p>
        )}
      </Modal>
    </div>
  );
}

export default Students;
