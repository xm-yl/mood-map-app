import { CoordinateDMS } from "../types/location";

// 度分秒转小数
export const useCoordinateUtils = () => {
    const dmsToDecimal = (degrees: number,minutes: number,seconds: number): number =>{
        return degrees + minutes/60 + seconds/3600;
    };


    const decimalToDms = (decimal: number): CoordinateDMS => {
        const degrees = Math.floor(decimal);
        const minutesDecimal = (decimal - degrees) * 60;
        const minutes = Math.floor(minutesDecimal);
        const seconds = (minutesDecimal - minutes) * 60;
        return {degrees , minutes , seconds: Number(seconds.toFixed(2))};
    };

    //计算地球上两点间的距离（过两点的大圆上的劣弧）
    const calculateDistance = (lat1: number,lng1: number,lat2: number,lng2: number): number => {
        console.log('计算距离输入:', { lat1, lng1, lat2, lng2 });
        const R = 6371000;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = 
            Math.sin(dLat / 2) * Math.sin(dLat / 2) + 
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a),Math.sqrt(1 - a));
        return R * c;
    };

    return {
        dmsToDecimal,
        decimalToDms,
        calculateDistance
    };
};