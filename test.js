const socket = new WebSocket("wss://iot.archilst.my.id/ws/sensor");

socket.onmessage = (event) => {
    console.log("Sensor:", event.data);
};
