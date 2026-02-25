const express = require('express');
const { exec, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// 加载工具配置
const toolsConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools.json'), 'utf-8'));
const tools = toolsConfig.tools;

// 中间件
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 辅助函数：执行命令
function execCommand(command) {
  return new Promise((resolve, reject) => {
    exec(command, { shell: '/bin/zsh' }, (error, stdout, stderr) => {
      if (error) {
        resolve({ success: false, output: stderr || error.message });
      } else {
        resolve({ success: true, output: stdout.trim() });
      }
    });
  });
}

// 辅助函数：检查工具是否已安装
async function checkToolInstalled(tool) {
  const result = await execCommand(tool.checkInstalled);
  return result.success;
}

// 辅助函数：获取工具安装路径
async function getToolPath(tool) {
  const result = await execCommand(tool.getPath);
  return result.success ? result.output : null;
}

// API: 获取所有工具状态
app.get('/api/tools', async (req, res) => {
  const toolsWithStatus = await Promise.all(
    tools.map(async (tool) => {
      const installed = await checkToolInstalled(tool);
      const installPath = installed ? await getToolPath(tool) : null;

      // 获取依赖状态
      const dependsOn = tool.dependsOn || [];
      const dependencyStatus = dependsOn.map((depId) => {
        const depTool = tools.find((t) => t.id === depId);
        return depTool ? {
          id: depId,
          name: depTool.name,
          installed: false // 将在前端判断
        } : null;
      }).filter(Boolean);

      return {
        ...tool,
        installed,
        installPath,
        configured: tool.checkConfigured ? (await execCommand(tool.checkConfigured)).success : null,
        dependencyStatus
      };
    })
  );

  res.json(toolsWithStatus);
});

// API: 安装工具
app.post('/api/install/:toolId', async (req, res) => {
  const { toolId } = req.params;
  const tool = tools.find((t) => t.id === toolId);

  if (!tool) {
    return res.status(404).json({ success: false, message: '工具不存在' });
  }

  // 检查依赖是否已安装
  for (const depId of tool.dependsOn || []) {
    const depTool = tools.find((t) => t.id === depId);
    if (depTool) {
      const depInstalled = await checkToolInstalled(depTool);
      if (!depInstalled) {
        return res.status(400).json({
          success: false,
          message: `依赖 ${depTool.name} 未安装`
        });
      }
    }
  }

  // 执行安装命令
  console.log(`正在安装 ${tool.name}...`);
  console.log(`命令: ${tool.install}`);

  exec(tool.install, { shell: '/bin/zsh' }, async (error, stdout, stderr) => {
    if (error) {
      console.error(`安装 ${tool.name} 失败:`, error.message);
      return res.status(500).json({
        success: false,
        message: `安装失败: ${error.message}`,
        output: stderr
      });
    }

    const installed = await checkToolInstalled(tool);
    const installPath = installed ? await getToolPath(tool) : null;

    res.json({
      success: true,
      message: `${tool.name} 安装成功`,
      installPath
    });
  });
});

// API: 卸载工具
app.post('/api/uninstall/:toolId', async (req, res) => {
  const { toolId } = req.params;
  const tool = tools.find((t) => t.id === toolId);

  if (!tool) {
    return res.status(404).json({ success: false, message: '工具不存在' });
  }

  // 执行卸载命令
  console.log(`正在卸载 ${tool.name}...`);
  console.log(`命令: ${tool.uninstall}`);

  exec(tool.uninstall, { shell: '/bin/zsh' }, async (error, stdout, stderr) => {
    if (error) {
      console.error(`卸载 ${tool.name} 失败:`, error.message);
      return res.status(500).json({
        success: false,
        message: `卸载失败: ${error.message}`,
        output: stderr
      });
    }

    const installed = await checkToolInstalled(tool);

    res.json({
      success: !installed,
      message: !installed ? `${tool.name} 卸载成功` : `${tool.name} 卸载失败`
    });
  });
});

// API: 配置工具
app.post('/api/configure/:toolId', async (req, res) => {
  const { toolId } = req.params;
  const tool = tools.find((t) => t.id === toolId);

  if (!tool) {
    return res.status(404).json({ success: false, message: '工具不存在' });
  }

  if (!tool.configure) {
    return res.status(400).json({ success: false, message: '该工具不支持配置' });
  }

  // 检查工具是否已安装
  const installed = await checkToolInstalled(tool);
  if (!installed) {
    return res.status(400).json({ success: false, message: `请先安装 ${tool.name}` });
  }

  // 执行配置命令
  console.log(`正在配置 ${tool.name}...`);
  console.log(`命令: ${tool.configure}`);

  exec(tool.configure, { shell: '/bin/zsh' }, async (error, stdout, stderr) => {
    if (error) {
      console.error(`配置 ${tool.name} 失败:`, error.message);
      return res.status(500).json({
        success: false,
        message: `配置失败: ${error.message}`,
        output: stderr
      });
    }

    const configured = tool.checkConfigured ? (await execCommand(tool.checkConfigured)).success : false;

    res.json({
      success: true,
      message: configured ? `${tool.name} 配置成功` : `${tool.name} 配置失败`,
      configFile: tool.configFile
    });
  });
});

// API: 获取工具路径
app.get('/api/path/:toolId', async (req, res) => {
  const { toolId } = req.params;
  const tool = tools.find((t) => t.id === toolId);

  if (!tool) {
    return res.status(404).json({ success: false, message: '工具不存在' });
  }

  const installed = await checkToolInstalled(tool);
  if (!installed) {
    return res.json({ installed: false, path: null });
  }

  const installPath = await getToolPath(tool);
  res.json({ installed: true, path: installPath });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`MacSetup 服务已启动: http://localhost:${PORT}`);
});
