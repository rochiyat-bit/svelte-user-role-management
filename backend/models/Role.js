module.exports = (sequelize, DataTypes) => {
  const Role = sequelize.define('Role', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true
      }
    },
    slug: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        is: /^[a-z0-9_-]+$/i // Only alphanumeric, underscore, and hyphen
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    is_system_role: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    }
  }, {
    tableName: 'roles',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['name']
      },
      {
        unique: true,
        fields: ['slug']
      }
    ],
    hooks: {
      beforeDestroy: async (role) => {
        if (role.is_system_role) {
          throw new Error('Cannot delete system role');
        }
      }
    }
  });

  Role.associate = (models) => {
    // Many-to-Many with User through UserRole
    Role.belongsToMany(models.User, {
      through: models.UserRole,
      foreignKey: 'role_id',
      otherKey: 'user_id',
      as: 'users'
    });

    // Many-to-Many with Permission through RolePermission
    Role.belongsToMany(models.Permission, {
      through: models.RolePermission,
      foreignKey: 'role_id',
      otherKey: 'permission_id',
      as: 'permissions'
    });

    // Has many UserRoles
    Role.hasMany(models.UserRole, {
      foreignKey: 'role_id',
      as: 'userRoles'
    });

    // Has many RolePermissions
    Role.hasMany(models.RolePermission, {
      foreignKey: 'role_id',
      as: 'rolePermissions'
    });
  };

  return Role;
};
