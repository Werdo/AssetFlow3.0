import { Card, Row, Col, Badge } from 'react-bootstrap';
import { useAuthStore } from '@store/authStore';

const Dashboard = () => {
  const { user } = useAuthStore();

  const modules = [
    { name: 'Articles', route: '/articles', description: 'Manage inventory articles', color: 'primary' },
    { name: 'Families', route: '/families', description: 'Organize article families', color: 'success' },
    { name: 'Clients', route: '/clients', description: 'Manage client database', color: 'info' },
    { name: 'Warehouses', route: '/warehouses', description: 'Warehouse management', color: 'warning' },
    { name: 'Locations', route: '/locations', description: 'Storage locations', color: 'secondary' },
    { name: 'Stock', route: '/stock', description: 'Inventory levels', color: 'danger' },
    { name: 'Lots', route: '/lots', description: 'Batch tracking', color: 'dark' },
    { name: 'Delivery Notes', route: '/delivery-notes', description: 'Inbound/Outbound operations', color: 'primary' },
    { name: 'Deposits', route: '/deposits', description: 'Payment deposits', color: 'success' },
    { name: 'Invoices', route: '/invoices', description: 'Invoice management', color: 'info' },
  ];

  return (
    <div>
      <div className="mb-4">
        <h2>Dashboard</h2>
        <p className="text-muted">
          Welcome back, <strong>{user?.name}</strong>!{' '}
          <Badge bg="secondary">{user?.role}</Badge>
        </p>
      </div>

      <Row className="g-4">
        <Col xs={12}>
          <Card className="shadow-sm">
            <Card.Body>
              <h5 className="mb-3">Quick Stats</h5>
              <Row>
                <Col md={3}>
                  <div className="text-center p-3 bg-light rounded">
                    <h3 className="mb-0 text-primary">-</h3>
                    <small className="text-muted">Total Articles</small>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center p-3 bg-light rounded">
                    <h3 className="mb-0 text-success">-</h3>
                    <small className="text-muted">Active Clients</small>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center p-3 bg-light rounded">
                    <h3 className="mb-0 text-warning">-</h3>
                    <small className="text-muted">Warehouses</small>
                  </div>
                </Col>
                <Col md={3}>
                  <div className="text-center p-3 bg-light rounded">
                    <h3 className="mb-0 text-info">-</h3>
                    <small className="text-muted">Pending Invoices</small>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12}>
          <h5 className="mb-3">System Modules</h5>
          <Row className="g-3">
            {modules.map((module) => (
              <Col key={module.route} xs={12} sm={6} lg={4} xl={3}>
                <Card className="h-100 shadow-sm hover-shadow" style={{ cursor: 'pointer' }}>
                  <Card.Body>
                    <h6 className="mb-2">
                      <Badge bg={module.color} className="me-2">
                        •
                      </Badge>
                      {module.name}
                    </h6>
                    <small className="text-muted">{module.description}</small>
                  </Card.Body>
                </Card>
              </Col>
            ))}

            {user?.role === 'admin' && (
              <>
                <Col xs={12} sm={6} lg={4} xl={3}>
                  <Card className="h-100 shadow-sm hover-shadow" style={{ cursor: 'pointer' }}>
                    <Card.Body>
                      <h6 className="mb-2">
                        <Badge bg="danger" className="me-2">
                          •
                        </Badge>
                        Users
                      </h6>
                      <small className="text-muted">User management (Admin only)</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col xs={12} sm={6} lg={4} xl={3}>
                  <Card className="h-100 shadow-sm hover-shadow" style={{ cursor: 'pointer' }}>
                    <Card.Body>
                      <h6 className="mb-2">
                        <Badge bg="secondary" className="me-2">
                          •
                        </Badge>
                        Settings
                      </h6>
                      <small className="text-muted">System settings (Admin only)</small>
                    </Card.Body>
                  </Card>
                </Col>
              </>
            )}
          </Row>
        </Col>

        <Col xs={12}>
          <Card className="shadow-sm bg-light">
            <Card.Body>
              <h6 className="mb-2">System Information</h6>
              <Row>
                <Col md={6}>
                  <small className="text-muted d-block">Version: 3.0.0</small>
                  <small className="text-muted d-block">Environment: Development</small>
                </Col>
                <Col md={6}>
                  <small className="text-muted d-block">Backend: Express.js + MongoDB</small>
                  <small className="text-muted d-block">Frontend: React + TypeScript + Bootstrap</small>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
