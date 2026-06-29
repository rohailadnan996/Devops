<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

$dataFile = 'data/data.json';

// Ensure data directory exists
if (!file_exists('data')) {
    mkdir('data', 0777, true);
}

// Ensure data file exists with default structure
if (!file_exists($dataFile)) {
    file_put_contents($dataFile, json_encode([
        'users' => [],
        'tasks' => [],
        'notifications' => []
    ]));
}

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

function getData() {
    global $dataFile;
    return json_decode(file_get_contents($dataFile), true);
}

function saveData($data) {
    global $dataFile;
    file_put_contents($dataFile, json_encode($data, JSON_PRETTY_PRINT));
}

if ($method === 'GET') {
    $data = getData();
    switch ($action) {
        case 'getUsers':
            echo json_encode($data['users'] ?? []);
            break;
        case 'getTasks':
            echo json_encode($data['tasks'] ?? []);
            break;
        case 'getNotifications':
            echo json_encode($data['notifications'] ?? []);
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Action not found']);
    }
} elseif ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $data = getData();
    
    switch ($action) {
        case 'saveUsers':
            $data['users'] = $input;
            saveData($data);
            echo json_encode(['status' => 'success']);
            break;
        case 'saveTasks':
            $data['tasks'] = $input;
            saveData($data);
            echo json_encode(['status' => 'success']);
            break;
        case 'saveNotifications':
            $data['notifications'] = $input;
            saveData($data);
            echo json_encode(['status' => 'success']);
            break;
        case 'addNotification':
            if (!isset($data['notifications'])) {
                $data['notifications'] = [];
            }
            if (!isset($input['id'])) {
                $input['id'] = 'notif_' . bin2hex(random_bytes(4)) . '_' . time();
            }
            if (!isset($input['timestamp'])) {
                $input['timestamp'] = date('c');
            }
            if (!isset($input['isRead'])) {
                $input['isRead'] = false;
            }
            $data['notifications'][] = $input;
            saveData($data);
            echo json_encode(['status' => 'success']);
            break;
        default:
            http_response_code(404);
            echo json_encode(['error' => 'Action not found']);
    }
}
