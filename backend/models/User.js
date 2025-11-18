const bcrypt = require('bcrypt');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        len: [3, 50],
        notEmpty: true
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    avatar_url: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
    },
    last_login: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'users',
    timestamps: true,
    paranoid: true, // Enable soft deletes
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['username']
      },
      {
        unique: true,
        fields: ['email']
      },
      {
        fields: ['email', 'is_active']
      },
      {
        fields: ['username', 'is_active']
      }
    ],
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
          user.password = await bcrypt.hash(user.password, rounds);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
          user.password = await bcrypt.hash(user.password, rounds);
        }
      }
    }
  });

  User.associate = (models) => {
    // Many-to-Many with Role through UserRole
    User.belongsToMany(models.Role, {
      through: models.UserRole,
      foreignKey: 'user_id',
      otherKey: 'role_id',
      as: 'roles'
    });

    // Has many UserRoles
    User.hasMany(models.UserRole, {
      foreignKey: 'user_id',
      as: 'userRoles'
    });

    // Has many AuditLogs
    User.hasMany(models.AuditLog, {
      foreignKey: 'user_id',
      as: 'auditLogs'
    });

    // Self-reference for assigned_by in UserRole
    User.hasMany(models.UserRole, {
      foreignKey: 'assigned_by',
      as: 'assignedRoles'
    });
  };

  // Instance method to compare password
  User.prototype.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  };

  // Instance method to get user's permissions
  User.prototype.getPermissions = async function() {
    const roles = await this.getRoles({
      include: [{
        model: sequelize.models.Permission,
        as: 'permissions',
        through: { attributes: [] }
      }]
    });

    const permissions = new Set();
    roles.forEach(role => {
      role.permissions.forEach(permission => {
        permissions.add(permission.slug);
      });
    });

    return Array.from(permissions);
  };

  // Instance method to check if user has permission
  User.prototype.hasPermission = async function(permissionSlug) {
    const permissions = await this.getPermissions();
    return permissions.includes(permissionSlug);
  };

  // Instance method to check if user has role
  User.prototype.hasRole = async function(roleSlug) {
    const roles = await this.getRoles();
    return roles.some(role => role.slug === roleSlug);
  };

  // Remove password from JSON response
  User.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());
    delete values.password;
    return values;
  };

  return User;
};
