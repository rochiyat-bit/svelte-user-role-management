/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - username
 *         - email
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: User ID
 *         username:
 *           type: string
 *           minLength: 3
 *           maxLength: 50
 *           description: Unique username
 *         email:
 *           type: string
 *           format: email
 *           description: User email address
 *         full_name:
 *           type: string
 *           maxLength: 100
 *           description: Full name of user
 *         avatar_url:
 *           type: string
 *           format: uri
 *           description: Avatar image URL
 *         is_active:
 *           type: boolean
 *           description: Whether user account is active
 *         last_login:
 *           type: string
 *           format: date-time
 *           description: Last login timestamp
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *       example:
 *         id: "550e8400-e29b-41d4-a716-446655440000"
 *         username: "johndoe"
 *         email: "john@example.com"
 *         full_name: "John Doe"
 *         is_active: true
 *         created_at: "2024-01-01T00:00:00Z"
 *
 *     Role:
 *       type: object
 *       required:
 *         - name
 *         - slug
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           maxLength: 50
 *         slug:
 *           type: string
 *           maxLength: 50
 *         description:
 *           type: string
 *         is_system_role:
 *           type: boolean
 *         created_at:
 *           type: string
 *           format: date-time
 *       example:
 *         id: "550e8400-e29b-41d4-a716-446655440000"
 *         name: "Admin"
 *         slug: "admin"
 *         description: "Administrator role"
 *         is_system_role: true
 *
 *     Permission:
 *       type: object
 *       required:
 *         - name
 *         - slug
 *         - module
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *           maxLength: 100
 *         slug:
 *           type: string
 *           maxLength: 100
 *         module:
 *           type: string
 *           maxLength: 50
 *         description:
 *           type: string
 *       example:
 *         id: "550e8400-e29b-41d4-a716-446655440000"
 *         name: "Create User"
 *         slug: "users.create"
 *         module: "users"
 *         description: "Permission to create new users"
 *
 *     AuditLog:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         user_id:
 *           type: string
 *           format: uuid
 *         action:
 *           type: string
 *         entity_type:
 *           type: string
 *         entity_id:
 *           type: string
 *           format: uuid
 *         old_values:
 *           type: object
 *         new_values:
 *           type: object
 *         ip_address:
 *           type: string
 *         user_agent:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 *
 *     LoginRequest:
 *       type: object
 *       required:
 *         - username
 *         - password
 *       properties:
 *         username:
 *           type: string
 *           description: Username or email
 *         password:
 *           type: string
 *           format: password
 *       example:
 *         username: "johndoe"
 *         password: "SecurePass123!"
 *
 *     LoginResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: object
 *           properties:
 *             user:
 *               $ref: '#/components/schemas/User'
 *             accessToken:
 *               type: string
 *             refreshToken:
 *               type: string
 *
 *     PaginationResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         data:
 *           type: array
 *           items:
 *             type: object
 *         pagination:
 *           type: object
 *           properties:
 *             page:
 *               type: integer
 *             limit:
 *               type: integer
 *             total:
 *               type: integer
 *             totalPages:
 *               type: integer
 */

module.exports = {};
